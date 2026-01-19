"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HealthController = void 0;
const common_1 = require("@nestjs/common");
const database_config_1 = require("../common/database/database.config");
const connection_manager_1 = require("../common/database/connection-manager");
const config_1 = require("@nestjs/config");
let HealthController = class HealthController {
    configService;
    databaseManager = database_config_1.DatabaseManager.getInstance();
    constructor(configService) {
        this.configService = configService;
    }
    async getHealth() {
        return {
            status: 'ok',
            timestamp: new Date().toISOString(),
            service: 'Constant Treasury API',
            version: '1.0.0'
        };
    }
    async getDatabaseInfo() {
        const databaseProvider = this.configService.get('DATABASE_PROVIDER');
        const databaseUrl = this.configService.get('DATABASE_URL');
        let connectionInfo = '';
        let connectionType = '';
        let isSupabase = false;
        if (databaseUrl) {
            const url = new URL(databaseUrl);
            const host = url.hostname;
            const port = url.port;
            const username = url.username;
            if (host.includes('supabase')) {
                connectionType = 'SUPABASE';
                isSupabase = true;
                connectionInfo = `${username}@${host}:${port}`;
            }
            else {
                connectionType = 'LOCAL POSTGRESQL';
                isSupabase = false;
                connectionInfo = `${username}@${host}:${port}`;
            }
        }
        return {
            timestamp: new Date().toISOString(),
            database: {
                provider: databaseProvider || 'Unknown',
                type: connectionType,
                isSupabase,
                connection: connectionInfo,
                status: 'connected'
            },
            environment: {
                nodeEnv: this.configService.get('NODE_ENV'),
                port: this.configService.get('PORT')
            }
        };
    }
    async getSupabaseHealth() {
        const startTime = Date.now();
        const config = this.databaseManager.getConfig();
        try {
            const connectionResult = await this.databaseManager.testConnection();
            const healthCheck = await this.databaseManager.runHealthCheck();
            const bogComplianceStatus = await this.checkBogComplianceTables();
            const cutoffMonitoringStatus = await this.checkCutoffMonitoring();
            const responseTime = Date.now() - startTime;
            return {
                status: connectionResult.success ? 'healthy' : 'unhealthy',
                timestamp: new Date().toISOString(),
                database: {
                    provider: config.provider,
                    connection: connectionResult.success,
                    message: connectionResult.message,
                    responseTime: `${responseTime}ms`,
                    extensions: healthCheck.extensions,
                    tables: healthCheck.tables
                },
                bogCompliance: bogComplianceStatus,
                cutoffMonitoring: cutoffMonitoringStatus,
                overall: {
                    ready: connectionResult.success &&
                        healthCheck.extensions.success &&
                        healthCheck.tables.success &&
                        bogComplianceStatus.operational &&
                        cutoffMonitoringStatus.operational,
                    checks: {
                        database: connectionResult.success,
                        extensions: healthCheck.extensions.success,
                        tables: healthCheck.tables.success,
                        bogCompliance: bogComplianceStatus.operational,
                        cutoffMonitoring: cutoffMonitoringStatus.operational
                    }
                }
            };
        }
        catch (error) {
            return {
                status: 'error',
                timestamp: new Date().toISOString(),
                database: {
                    provider: config.provider,
                    connection: false,
                    message: error.message,
                    responseTime: `${Date.now() - startTime}ms`
                },
                overall: {
                    ready: false,
                    error: error.message
                }
            };
        }
    }
    async getBogComplianceStatus() {
        try {
            const prisma = await connection_manager_1.connectionManager.getConnection();
            const auditLogs = await prisma.bogComplianceAudit.findMany({
                take: 10,
                orderBy: { operationTime: 'desc' },
                select: {
                    operationType: true,
                    operationTime: true,
                    success: true,
                    errorMessage: true
                }
            });
            const recentOperations = await prisma.bogComplianceAudit.groupBy({
                by: ['operationType'],
                where: {
                    operationTime: {
                        gte: new Date(Date.now() - 24 * 60 * 60 * 1000)
                    }
                },
                _count: {
                    id: true
                },
                _sum: {
                    success: true
                }
            });
            const cutoffChecks = await prisma.bogComplianceAudit.findMany({
                where: {
                    operationType: 'CUTOFF_CHECK',
                    operationTime: {
                        gte: new Date(Date.now() - 24 * 60 * 60 * 1000)
                    }
                },
                orderBy: { operationTime: 'desc' },
                take: 5
            });
            await prisma.$disconnect();
            return {
                status: 'operational',
                timestamp: new Date().toISOString(),
                auditLogs: {
                    recent: auditLogs,
                    summary: recentOperations.map(op => ({
                        operationType: op.operationType,
                        totalOperations: op._count.id,
                        successfulOperations: op._sum.success || 0,
                        successRate: op._count.id > 0 ?
                            Math.round(((op._sum.success || 0) / op._count.id) * 100) : 0
                    }))
                },
                cutoffMonitoring: {
                    recentChecks: cutoffChecks,
                    operational: cutoffChecks.length > 0
                },
                compliance: {
                    auditLoggingEnabled: true,
                    cutoffMonitoringEnabled: true,
                    networkFailureLoggingEnabled: true,
                    regulatoryReportingEnabled: true
                }
            };
        }
        catch (error) {
            return {
                status: 'error',
                timestamp: new Date().toISOString(),
                error: error.message
            };
        }
    }
    async getDemoReadyStatus() {
        try {
            const supabaseHealth = await this.getSupabaseHealth();
            const bogCompliance = await this.getBogComplianceStatus();
            const prisma = await connection_manager_1.connectionManager.getConnection();
            const [userCount, securityCount, auctionCount, adminCount] = await Promise.all([
                prisma.user.count(),
                prisma.security.count(),
                prisma.auction.count(),
                prisma.user.count({
                    where: {
                        role: {
                            in: ['SUPER_ADMIN', 'ADMIN']
                        }
                    }
                })
            ]);
            await prisma.$disconnect();
            const demoReady = {
                overall: supabaseHealth.overall.ready &&
                    bogCompliance.status === 'operational' &&
                    userCount > 0 &&
                    securityCount > 0 &&
                    adminCount > 0,
                checks: {
                    database: supabaseHealth.database?.connection || false,
                    extensions: supabaseHealth.database?.extensions?.success || false,
                    tables: supabaseHealth.database?.tables?.success || false,
                    bogCompliance: bogCompliance.status === 'operational',
                    demoData: {
                        users: userCount > 0,
                        securities: securityCount > 0,
                        auctions: auctionCount > 0,
                        admins: adminCount > 0
                    }
                },
                data: {
                    userCount,
                    securityCount,
                    auctionCount,
                    adminCount
                },
                timestamp: new Date().toISOString(),
                recommendations: this.generateRecommendations(supabaseHealth, bogCompliance, {
                    userCount, securityCount, auctionCount, adminCount
                })
            };
            return demoReady;
        }
        catch (error) {
            return {
                overall: false,
                status: 'error',
                error: error.message,
                timestamp: new Date().toISOString()
            };
        }
    }
    async checkBogComplianceTables() {
        try {
            const prisma = await connection_manager_1.connectionManager.getConnection();
            const requiredTables = [
                'bogComplianceAudit',
                'pdSubmission',
                'allotment',
                'settlementInstruction',
                'bogApiLog'
            ];
            const tableStatus = {};
            let allExist = true;
            for (const table of requiredTables) {
                try {
                    const count = await prisma[table].count();
                    tableStatus[table] = {
                        exists: true,
                        recordCount: count
                    };
                }
                catch (error) {
                    tableStatus[table] = {
                        exists: false,
                        error: error.message
                    };
                    allExist = false;
                }
            }
            await prisma.$disconnect();
            return {
                operational: allExist,
                tables: tableStatus,
                totalTables: requiredTables.length,
                existingTables: Object.values(tableStatus).filter((t) => t.exists).length
            };
        }
        catch (error) {
            return {
                operational: false,
                error: error.message
            };
        }
    }
    async checkCutoffMonitoring() {
        try {
            const prisma = await connection_manager_1.connectionManager.getConnection();
            const testResult = await prisma.$queryRaw `
        SELECT EXISTS (
          SELECT 1 FROM information_schema.routines 
          WHERE routine_name = 'check_csd_submission_deadline'
        ) as function_exists
      `;
            const functionExists = testResult[0]?.function_exists || false;
            const recentChecks = await prisma.bogComplianceAudit.count({
                where: {
                    operationType: 'CUTOFF_CHECK',
                    operationTime: {
                        gte: new Date(Date.now() - 24 * 60 * 60 * 1000)
                    }
                }
            });
            await prisma.$disconnect();
            return {
                operational: functionExists,
                functionExists,
                recentChecksIn24h: recentChecks,
                cutoffTime: '16:20:00 GMT',
                status: functionExists ? 'active' : 'not configured'
            };
        }
        catch (error) {
            return {
                operational: false,
                error: error.message
            };
        }
    }
    generateRecommendations(supabaseHealth, bogCompliance, dataCounts) {
        const recommendations = [];
        if (!supabaseHealth.database?.connection) {
            recommendations.push('Fix database connection issues');
        }
        if (!supabaseHealth.database?.extensions?.success) {
            recommendations.push('Enable required PostgreSQL extensions (uuid-ossp, pgcrypto)');
        }
        if (!bogCompliance.compliance?.auditLoggingEnabled) {
            recommendations.push('Configure BoG compliance audit logging');
        }
        if (dataCounts.userCount === 0) {
            recommendations.push('Run user seeding script to create demo users');
        }
        if (dataCounts.securityCount === 0) {
            recommendations.push('Run securities seeding script to create demo securities');
        }
        if (dataCounts.adminCount === 0) {
            recommendations.push('Create admin users for platform access');
        }
        if (recommendations.length === 0) {
            recommendations.push('System is ready for demo! 🎉');
        }
        return recommendations;
    }
};
exports.HealthController = HealthController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], HealthController.prototype, "getHealth", null);
__decorate([
    (0, common_1.Get)('database'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], HealthController.prototype, "getDatabaseInfo", null);
__decorate([
    (0, common_1.Get)('supabase'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], HealthController.prototype, "getSupabaseHealth", null);
__decorate([
    (0, common_1.Get)('bog-compliance'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], HealthController.prototype, "getBogComplianceStatus", null);
__decorate([
    (0, common_1.Get)('demo-ready'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], HealthController.prototype, "getDemoReadyStatus", null);
exports.HealthController = HealthController = __decorate([
    (0, common_1.Controller)('health'),
    __metadata("design:paramtypes", [config_1.ConfigService])
], HealthController);
//# sourceMappingURL=health.controller.js.map