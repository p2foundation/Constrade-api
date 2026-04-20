import { UserActivityService } from '../user-activity/user-activity.service';
export declare class UserActivityController {
    private readonly activityService;
    private readonly logger;
    constructor(activityService: UserActivityService);
    getDashboardData(days?: string): Promise<{
        metrics: {
            id: string;
            createdAt: Date;
            date: Date;
            updatedAt: Date;
            newUsers: number;
            totalLogins: number;
            uniqueUsers: number;
            failedLogins: number;
            suspiciousActivities: number;
            activeSessions: number;
            avgSessionDuration: number;
            topCountries: import("@prisma/client/runtime/library").JsonValue | null;
            topDevices: import("@prisma/client/runtime/library").JsonValue | null;
            riskEvents: number;
        }[];
        currentActiveSessions: number;
        unresolvedSecurityEvents: number;
    }>;
    getRealTimeMonitoring(): Promise<{
        recentLogins: number;
        activeSessions: number;
        recentSecurityEvents: number;
        topCountries: {
            country: string;
            count: number;
        }[];
        suspiciousLogins: number;
        unresolvedSecurityEvents: number;
        timestamp: Date;
    }>;
    getSessions(limit: string | undefined, status: string, userId: string): Promise<({
        user: {
            id: string;
            email: string;
            firstName: string | null;
            lastName: string | null;
        };
    } & {
        id: string;
        ipAddress: string;
        userAgent: string | null;
        createdAt: Date;
        userId: string;
        expiresAt: Date;
        status: string;
        updatedAt: Date;
        sessionToken: string;
        deviceFingerprint: string | null;
        location: import("@prisma/client/runtime/library").JsonValue | null;
        loginMethod: string;
        lastActivityAt: Date;
        terminatedAt: Date | null;
        terminationReason: string | null;
        riskScore: number;
        mfaVerified: boolean;
    })[]>;
    getSessionDetails(sessionId: string): Promise<({
        user: {
            id: string;
            email: string;
            firstName: string | null;
            lastName: string | null;
        };
    } & {
        id: string;
        ipAddress: string;
        userAgent: string | null;
        createdAt: Date;
        userId: string;
        expiresAt: Date;
        status: string;
        updatedAt: Date;
        sessionToken: string;
        deviceFingerprint: string | null;
        location: import("@prisma/client/runtime/library").JsonValue | null;
        loginMethod: string;
        lastActivityAt: Date;
        terminatedAt: Date | null;
        terminationReason: string | null;
        riskScore: number;
        mfaVerified: boolean;
    })[]>;
    terminateSession(sessionId: string, body: {
        reason: string;
    }, adminId: string): Promise<{
        id: string;
        ipAddress: string;
        userAgent: string | null;
        createdAt: Date;
        userId: string;
        expiresAt: Date;
        status: string;
        updatedAt: Date;
        sessionToken: string;
        deviceFingerprint: string | null;
        location: import("@prisma/client/runtime/library").JsonValue | null;
        loginMethod: string;
        lastActivityAt: Date;
        terminatedAt: Date | null;
        terminationReason: string | null;
        riskScore: number;
        mfaVerified: boolean;
    }>;
    getSecurityEvents(filters: {
        severity?: string;
        eventType?: string;
        resolved?: string;
        startDate?: string;
        endDate?: string;
        limit?: string;
    }): Promise<({
        user: {
            id: string;
            email: string;
            firstName: string | null;
            lastName: string | null;
        } | null;
    } & {
        id: string;
        ipAddress: string;
        userAgent: string | null;
        createdAt: Date;
        userId: string | null;
        description: string;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        eventType: string;
        severity: string;
        resolved: boolean;
        resolvedAt: Date | null;
        resolvedBy: string | null;
    })[]>;
    resolveSecurityEvent(eventId: string, resolverId: string): Promise<{
        id: string;
        ipAddress: string;
        userAgent: string | null;
        createdAt: Date;
        userId: string | null;
        description: string;
        metadata: import("@prisma/client/runtime/library").JsonValue | null;
        eventType: string;
        severity: string;
        resolved: boolean;
        resolvedAt: Date | null;
        resolvedBy: string | null;
    }>;
    getLoginTrends(days?: string): Promise<{
        trends: {
            date: string;
            totalLogins: number;
            uniqueUsers: number;
            failedLogins: number;
            suspiciousActivities: number;
        }[];
        summary: {
            totalLogins: number;
            uniqueUsers: number;
            failedLogins: number;
            suspiciousActivities: number;
        };
    }>;
    getGeographicAnalytics(hours?: string): Promise<{
        topCountries: {
            country: string;
            count: number;
        }[];
        timeframe: string;
        timestamp: Date;
    }>;
    getRiskAssessment(hours?: string): Promise<{
        summary: {
            totalEvents: number;
            suspiciousLogins: number;
            unresolvedEvents: number;
        };
        riskBySeverity: Record<string, number>;
        riskByType: Record<string, number>;
        recentEvents: ({
            user: {
                id: string;
                email: string;
                firstName: string | null;
                lastName: string | null;
            } | null;
        } & {
            id: string;
            ipAddress: string;
            userAgent: string | null;
            createdAt: Date;
            userId: string | null;
            description: string;
            metadata: import("@prisma/client/runtime/library").JsonValue | null;
            eventType: string;
            severity: string;
            resolved: boolean;
            resolvedAt: Date | null;
            resolvedBy: string | null;
        })[];
        timeframe: string;
    }>;
    getSessionDurationAnalytics(days?: string): Promise<{
        averageSessionDuration: number;
        dailyAverages: {
            date: string;
            avgDuration: number;
            activeSessions: number;
        }[];
    }>;
    exportActivityLogs(filters: {
        startDate?: string;
        endDate?: string;
        eventType?: string;
        format?: string;
    }): Promise<{
        data: {
            timestamp: Date;
            eventType: string;
            severity: string;
            description: string;
            userId: string | null;
            resolved: boolean;
            metadata: import("@prisma/client/runtime/library").JsonValue;
        }[];
        metadata: {
            exportDate: Date;
            period: {
                startDate: Date;
                endDate: Date;
            };
            totalRecords: number;
        };
    }>;
    getSecurityHealth(): Promise<{
        healthScore: number;
        status: string;
        metrics: {
            activeSessions: number;
            recentLogins: number;
            securityEvents: number;
            suspiciousLogins: number;
            criticalEvents: number;
            highSeverityEvents: number;
            unresolvedEvents: number;
        };
        recommendations: string[];
    }>;
    private generateSecurityRecommendations;
}
