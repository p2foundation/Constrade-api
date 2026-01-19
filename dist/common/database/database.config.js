"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = exports.databaseManager = exports.DatabaseManager = void 0;
class DatabaseManager {
    static instance;
    config;
    constructor() {
        this.config = this.loadConfig();
    }
    static getInstance() {
        if (!DatabaseManager.instance) {
            DatabaseManager.instance = new DatabaseManager();
        }
        return DatabaseManager.instance;
    }
    loadConfig() {
        const provider = (process.env.DATABASE_PROVIDER || 'local');
        if (provider === 'supabase') {
            return {
                provider: 'supabase',
                url: process.env.DATABASE_URL || '',
                poolingUrl: process.env.DATABASE_URL_POOLING,
                serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
                projectId: process.env.SUPABASE_PROJECT_ID
            };
        }
        else {
            return {
                provider: 'local',
                url: process.env.DATABASE_URL_LOCAL || process.env.DATABASE_URL || ''
            };
        }
    }
    getConfig() {
        return this.config;
    }
    getDatabaseUrl() {
        if (this.config.provider === 'supabase' && this.config.poolingUrl) {
            return this.config.poolingUrl;
        }
        return this.config.url;
    }
    getDirectDatabaseUrl() {
        return this.config.url;
    }
    isSupabase() {
        return this.config.provider === 'supabase';
    }
    isLocal() {
        return this.config.provider === 'local';
    }
    getSupabaseClient() {
        if (!this.isSupabase()) {
            throw new Error('Supabase client can only be used with Supabase provider');
        }
        const { createClient } = require('@supabase/supabase-js');
        return createClient(`https://${this.config.projectId}.supabase.co`, this.config.serviceRoleKey, {
            db: {
                schema: 'public'
            },
            auth: {
                autoRefreshToken: false,
                persistSession: false
            }
        });
    }
    async testConnection() {
        try {
            const { PrismaClient } = require('@prisma/client');
            const prisma = new PrismaClient({
                datasources: {
                    db: {
                        url: this.getDatabaseUrl()
                    }
                }
            });
            await prisma.$connect();
            const result = await prisma.$queryRaw `SELECT version() as version`;
            await prisma.$disconnect();
            return {
                success: true,
                message: `Connected to ${this.config.provider} database: ${JSON.stringify(result[0]).substring(0, 100)}...`
            };
        }
        catch (error) {
            return {
                success: false,
                message: `Failed to connect to ${this.config.provider} database: ${error.message}`
            };
        }
    }
    async runHealthCheck() {
        const result = {
            database: await this.testConnection(),
            extensions: { success: true, missing: [] },
            tables: { success: true, count: 0 }
        };
        if (result.database.success) {
            try {
                const { PrismaClient } = require('@prisma/client');
                const prisma = new PrismaClient({
                    datasources: {
                        db: {
                            url: this.getDatabaseUrl()
                        }
                    }
                });
                const requiredExtensions = ['uuid-ossp', 'pgcrypto'];
                for (const ext of requiredExtensions) {
                    const extResult = await prisma.$queryRaw `
            SELECT 1 FROM pg_extension WHERE extname = ${ext}
          `;
                    if (extResult.length === 0) {
                        result.extensions.missing.push(ext);
                        result.extensions.success = false;
                    }
                }
                const tableCount = await prisma.$queryRaw `
          SELECT COUNT(*) as count FROM information_schema.tables 
          WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
        `;
                result.tables.count = parseInt(tableCount[0].count);
                await prisma.$disconnect();
            }
            catch (error) {
                result.extensions.success = false;
                result.tables.success = false;
            }
        }
        return result;
    }
}
exports.DatabaseManager = DatabaseManager;
exports.databaseManager = DatabaseManager.getInstance();
exports.config = {
    development: {
        provider: process.env.NODE_ENV === 'development' ? 'local' : 'supabase',
        logQueries: process.env.NODE_ENV === 'development',
        errorFormat: 'pretty'
    },
    production: {
        provider: 'supabase',
        logQueries: false,
        errorFormat: 'minimal'
    },
    test: {
        provider: 'local',
        logQueries: false,
        errorFormat: 'minimal'
    }
};
//# sourceMappingURL=database.config.js.map