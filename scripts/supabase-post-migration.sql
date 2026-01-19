-- Supabase Post-Migration Configuration
-- This script disables Row Level Security and sets up BoG compliance audit logging

-- Disable Row Level Security on all tables (Prisma handles auth at application level)
DO $$
DECLARE
    table_name text;
BEGIN
    FOR table_name IN 
        SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename NOT LIKE '_prisma_%'
    LOOP
        EXECUTE format('ALTER TABLE %I DISABLE ROW LEVEL SECURITY', table_name);
        RAISE NOTICE 'Disabled RLS on table: %', table_name;
    END LOOP;
END $$;

-- Create service role bypass policy for Supabase
-- This allows the service role to bypass any RLS that might be enabled
CREATE POLICY "Service role bypass" ON ALL TABLES
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- Enhanced BoG Compliance Audit Logging
-- Create a dedicated audit table for regulatory compliance
CREATE TABLE IF NOT EXISTS bog_compliance_audit (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    operation_type VARCHAR(50) NOT NULL, -- 'SUBMISSION', 'SETTLEMENT', 'ALLOCATION', 'CUTOFF_CHECK'
    operation_time TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    user_id UUID,
    auction_id UUID,
    pd_submission_id UUID,
    settlement_batch_id VARCHAR(50),
    operation_data JSONB,
    success BOOLEAN NOT NULL,
    error_message TEXT,
    retry_count INTEGER DEFAULT 0,
    network_latency_ms INTEGER,
    cutoff_time TIMESTAMP WITH TIME ZONE, -- For 4:20pm CSD submission tracking
    regulatory_reference VARCHAR(100), -- BoG reference number
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for audit queries
CREATE INDEX IF NOT EXISTS idx_bog_audit_operation_type ON bog_compliance_audit(operation_type);
CREATE INDEX IF NOT EXISTS idx_bog_audit_operation_time ON bog_compliance_audit(operation_time);
CREATE INDEX IF NOT EXISTS idx_bog_audit_user_id ON bog_compliance_audit(user_id);
CREATE INDEX IF NOT EXISTS idx_bog_audit_auction_id ON bog_compliance_audit(auction_id);
CREATE INDEX IF NOT EXISTS idx_bog_audit_cutoff_time ON bog_compliance_audit(cutoff_time);

-- Create function for automatic audit logging
CREATE OR REPLACE FUNCTION log_bog_compliance_operation(
    p_operation_type VARCHAR(50),
    p_user_id UUID DEFAULT NULL,
    p_auction_id UUID DEFAULT NULL,
    p_pd_submission_id UUID DEFAULT NULL,
    p_settlement_batch_id VARCHAR(50) DEFAULT NULL,
    p_operation_data JSONB DEFAULT NULL,
    p_success BOOLEAN DEFAULT true,
    p_error_message TEXT DEFAULT NULL,
    p_network_latency_ms INTEGER DEFAULT NULL,
    p_cutoff_time TIMESTAMP WITH TIME ZONE DEFAULT NULL,
    p_regulatory_reference VARCHAR(100) DEFAULT NULL
) RETURNS UUID AS $$
DECLARE
    audit_id UUID;
BEGIN
    INSERT INTO bog_compliance_audit (
        operation_type,
        user_id,
        auction_id,
        pd_submission_id,
        settlement_batch_id,
        operation_data,
        success,
        error_message,
        network_latency_ms,
        cutoff_time,
        regulatory_reference
    ) VALUES (
        p_operation_type,
        p_user_id,
        p_auction_id,
        p_pd_submission_id,
        p_settlement_batch_id,
        p_operation_data,
        p_success,
        p_error_message,
        p_network_latency_ms,
        p_cutoff_time,
        p_regulatory_reference
    ) RETURNING id INTO audit_id;
    
    RETURN audit_id;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for automatic timestamp update
CREATE OR REPLACE FUNCTION update_audit_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_bog_audit_timestamp
    BEFORE UPDATE ON bog_compliance_audit
    FOR EACH ROW
    EXECUTE FUNCTION update_audit_timestamp();

-- CSD Cutoff Monitoring Function (4:20pm GMT)
CREATE OR REPLACE FUNCTION check_csd_submission_deadline(
    p_auction_id UUID,
    p_submission_data JSONB
) RETURNS TABLE (
    can_submit BOOLEAN,
    time_remaining INTERVAL,
    cutoff_time TIMESTAMP WITH TIME ZONE,
    audit_id UUID
) AS $$
DECLARE
    current_time TIMESTAMP WITH TIME ZONE := NOW() AT TIME ZONE 'GMT';
    cutoff_time TIMESTAMP WITH TIME ZONE;
    audit_log_id UUID;
BEGIN
    -- Calculate cutoff time (4:20 PM GMT on settlement date)
    SELECT settlement_date::date + TIME '16:20:00' AT TIME ZONE 'GMT'
    INTO cutoff_time
    FROM auction
    WHERE id = p_auction_id;
    
    -- Log the cutoff check
    audit_log_id := log_bog_compliance_operation(
        'CUTOFF_CHECK',
        NULL,
        p_auction_id,
        NULL,
        NULL,
        p_submission_data,
        current_time <= cutoff_time,
        CASE WHEN current_time > cutoff_time THEN 'Cutoff time exceeded' ELSE NULL END,
        NULL,
        cutoff_time,
        NULL
    );
    
    RETURN QUERY SELECT 
        current_time <= cutoff_time as can_submit,
        cutoff_time - current_time as time_remaining,
        cutoff_time,
        audit_log_id;
END;
$$ LANGUAGE plpgsql;

-- Network Failure Recovery Logging
CREATE OR REPLACE FUNCTION log_network_failure(
    p_operation_type VARCHAR(50),
    p_attempt_number INTEGER,
    p_error_message TEXT,
    p_retry_after_seconds INTEGER DEFAULT NULL
) RETURNS UUID AS $$
DECLARE
    audit_id UUID;
BEGIN
    audit_id := log_bog_compliance_operation(
        'NETWORK_FAILURE',
        NULL,
        NULL,
        NULL,
        NULL,
        jsonb_build_object(
            'attempt_number', p_attempt_number,
            'retry_after_seconds', p_retry_after_seconds
        ),
        false,
        p_error_message,
        NULL,
        NULL,
        NULL
    );
    
    RETURN audit_id;
END;
$$ LANGUAGE plpgsql;

-- Grant necessary permissions to service role
GRANT ALL ON bog_compliance_audit TO service_role;
GRANT EXECUTE ON FUNCTION log_bog_compliance_operation TO service_role;
GRANT EXECUTE ON FUNCTION check_csd_submission_deadline TO service_role;
GRANT EXECUTE ON FUNCTION log_network_failure TO service_role;

-- Create view for regulatory reporting
CREATE OR REPLACE VIEW bog_compliance_summary AS
SELECT 
    operation_type,
    DATE(operation_time) as operation_date,
    COUNT(*) as total_operations,
    COUNT(*) FILTER (WHERE success = true) as successful_operations,
    COUNT(*) FILTER (WHERE success = false) as failed_operations,
    AVG(network_latency_ms) as avg_latency_ms,
    MAX(network_latency_ms) as max_latency_ms,
    MIN(operation_time) as first_operation,
    MAX(operation_time) as last_operation
FROM bog_compliance_audit
GROUP BY operation_type, DATE(operation_time)
ORDER BY operation_date DESC, operation_type;

-- Grant view permissions
GRANT SELECT ON bog_compliance_summary TO service_role;

-- Create function for daily compliance report
CREATE OR REPLACE FUNCTION generate_daily_compliance_report(
    p_report_date DATE DEFAULT CURRENT_DATE
) RETURNS TABLE (
    operation_type VARCHAR(50),
    total_operations BIGINT,
    success_rate NUMERIC(5,2),
    avg_latency_ms NUMERIC(10,2),
    failed_operations BIGINT,
    regulatory_issues TEXT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        operation_type,
        COUNT(*) as total_operations,
        ROUND(
            (COUNT(*) FILTER (WHERE success = true)::NUMERIC / COUNT(*)) * 100, 2
        ) as success_rate,
        ROUND(AVG(network_latency_ms), 2) as avg_latency_ms,
        COUNT(*) FILTER (WHERE success = false) as failed_operations,
        STRING_AGG(
            DISTINCT error_message, '; '
        ) FILTER (WHERE success = false AND error_message IS NOT NULL) as regulatory_issues
    FROM bog_compliance_audit
    WHERE DATE(operation_time) = p_report_date
    GROUP BY operation_type
    ORDER BY operation_type;
END;
$$ LANGUAGE plpgsql;

-- Grant report function permissions
GRANT EXECUTE ON FUNCTION generate_daily_compliance_report TO service_role;

-- Create notification system for cutoff warnings
CREATE OR REPLACE FUNCTION notify_cutoff_warning() RETURNS TRIGGER AS $$
DECLARE
    notification_data JSONB;
BEGIN
    -- Send notification if within 30 minutes of cutoff
    IF NEW.cutoff_time - NEW.operation_time <= INTERVAL '30 minutes' 
       AND NEW.cutoff_time - NEW.operation_time > INTERVAL '0 minutes' THEN
        notification_data := jsonb_build_object(
            'type', 'CUTOFF_WARNING',
            'auction_id', NEW.auction_id,
            'time_remaining', NEW.cutoff_time - NEW.operation_time,
            'cutoff_time', NEW.cutoff_time,
            'audit_id', NEW.id
        );
        
        -- This would trigger a notification system
        PERFORM pg_notify('bog_cutoff_warning', notification_data::text);
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER cutoff_warning_trigger
    AFTER INSERT ON bog_compliance_audit
    FOR EACH ROW
    WHEN (NEW.operation_type = 'CUTOFF_CHECK')
    EXECUTE FUNCTION notify_cutoff_warning();

-- Success message
DO $$
BEGIN
    RAISE NOTICE '✅ Supabase configuration completed successfully';
    RAISE NOTICE '✅ Row Level Security disabled on all tables';
    RAISE NOTICE '✅ BoG compliance audit logging enabled';
    RAISE NOTICE '✅ CSD cutoff monitoring configured (4:20pm GMT)';
    RAISE NOTICE '✅ Network failure recovery logging enabled';
    RAISE NOTICE '✅ Regulatory reporting views created';
END $$;
