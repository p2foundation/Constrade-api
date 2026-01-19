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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var UserActivityController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserActivityController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const user_activity_service_1 = require("../user-activity/user-activity.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../auth/guards/roles.guard");
const roles_decorator_1 = require("../auth/decorators/roles.decorator");
const ip_whitelist_guard_1 = require("../common/guards/ip-whitelist.guard");
let UserActivityController = UserActivityController_1 = class UserActivityController {
    activityService;
    logger = new common_1.Logger(UserActivityController_1.name);
    constructor(activityService) {
        this.activityService = activityService;
    }
    async getDashboardData(days = '30') {
        const daysNum = parseInt(days) || 30;
        return this.activityService.getActivityMetrics(daysNum);
    }
    async getRealTimeMonitoring() {
        return this.activityService.getRealTimeMonitoring();
    }
    async getSessions(limit = '100', status, userId) {
        const limitNum = parseInt(limit) || 100;
        if (userId) {
            return this.activityService.getUserSessions(userId, limitNum);
        }
        return this.activityService.getActiveSessions(limitNum);
    }
    async getSessionDetails(sessionId) {
        return this.activityService.getUserSessions('', 1);
    }
    async terminateSession(sessionId, body, adminId) {
        return this.activityService.terminateSession(sessionId, body.reason || 'ADMIN_TERMINATION', adminId);
    }
    async getSecurityEvents(filters) {
        const parsedFilters = {
            ...filters,
            limit: filters.limit ? parseInt(filters.limit) : undefined,
            startDate: filters.startDate ? new Date(filters.startDate) : undefined,
            endDate: filters.endDate ? new Date(filters.endDate) : undefined,
            resolved: filters.resolved !== undefined ? filters.resolved === 'true' : undefined,
        };
        return this.activityService.getSecurityEvents(parsedFilters);
    }
    async resolveSecurityEvent(eventId, resolverId) {
        return this.activityService.resolveSecurityEvent(eventId, resolverId);
    }
    async getLoginTrends(days = '30') {
        const daysNum = parseInt(days) || 30;
        const metrics = await this.activityService.getActivityMetrics(daysNum);
        const trends = metrics.metrics.map(metric => ({
            date: metric.date.toISOString().split('T')[0],
            totalLogins: metric.totalLogins,
            uniqueUsers: metric.uniqueUsers,
            failedLogins: metric.failedLogins,
            suspiciousActivities: metric.suspiciousActivities,
        }));
        return {
            trends,
            summary: {
                totalLogins: trends.reduce((sum, day) => sum + day.totalLogins, 0),
                uniqueUsers: trends.reduce((sum, day) => sum + day.uniqueUsers, 0),
                failedLogins: trends.reduce((sum, day) => sum + day.failedLogins, 0),
                suspiciousActivities: trends.reduce((sum, day) => sum + day.suspiciousActivities, 0),
            },
        };
    }
    async getGeographicAnalytics(hours = '24') {
        const hoursNum = parseInt(hours) || 24;
        const realTimeData = await this.activityService.getRealTimeMonitoring();
        return {
            topCountries: realTimeData.topCountries,
            timeframe: `${hoursNum} hours`,
            timestamp: realTimeData.timestamp,
        };
    }
    async getRiskAssessment(hours = '24') {
        const hoursNum = parseInt(hours) || 24;
        const realTimeData = await this.activityService.getRealTimeMonitoring();
        const securityEvents = await this.activityService.getSecurityEvents({
            startDate: new Date(Date.now() - hoursNum * 60 * 60 * 1000),
            limit: 100,
        });
        const riskBySeverity = securityEvents.reduce((acc, event) => {
            acc[event.severity] = (acc[event.severity] || 0) + 1;
            return acc;
        }, {});
        const riskByType = securityEvents.reduce((acc, event) => {
            acc[event.eventType] = (acc[event.eventType] || 0) + 1;
            return acc;
        }, {});
        return {
            summary: {
                totalEvents: securityEvents.length,
                suspiciousLogins: realTimeData.suspiciousLogins,
                unresolvedEvents: realTimeData.unresolvedSecurityEvents,
            },
            riskBySeverity,
            riskByType,
            recentEvents: securityEvents.slice(0, 10),
            timeframe: `${hoursNum} hours`,
        };
    }
    async getSessionDurationAnalytics(days = '7') {
        const daysNum = parseInt(days) || 7;
        const metrics = await this.activityService.getActivityMetrics(daysNum);
        return {
            averageSessionDuration: metrics.metrics.reduce((sum, day) => sum + day.avgSessionDuration, 0) / metrics.metrics.length,
            dailyAverages: metrics.metrics.map(metric => ({
                date: metric.date.toISOString().split('T')[0],
                avgDuration: metric.avgSessionDuration,
                activeSessions: metric.activeSessions,
            })),
        };
    }
    async exportActivityLogs(filters) {
        const startDate = filters.startDate ? new Date(filters.startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
        const endDate = filters.endDate ? new Date(filters.endDate) : new Date();
        const securityEvents = await this.activityService.getSecurityEvents({
            startDate,
            endDate,
            eventType: filters.eventType,
            limit: 10000,
        });
        const exportData = securityEvents.map(event => ({
            timestamp: event.createdAt,
            eventType: event.eventType,
            severity: event.severity,
            description: event.description,
            userId: event.userId,
            resolved: event.resolved,
            metadata: event.metadata,
        }));
        return {
            data: exportData,
            metadata: {
                exportDate: new Date(),
                period: { startDate, endDate },
                totalRecords: exportData.length,
            },
        };
    }
    async getSecurityHealth() {
        const realTimeData = await this.activityService.getRealTimeMonitoring();
        const recentEvents = await this.activityService.getSecurityEvents({
            startDate: new Date(Date.now() - 24 * 60 * 60 * 1000),
            limit: 100,
        });
        const criticalEvents = recentEvents.filter(e => e.severity === 'CRITICAL').length;
        const highSeverityEvents = recentEvents.filter(e => e.severity === 'HIGH').length;
        const unresolvedEvents = recentEvents.filter(e => !e.resolved).length;
        const healthScore = Math.max(0, 100 - (criticalEvents * 20) - (highSeverityEvents * 10) - (unresolvedEvents * 5));
        return {
            healthScore,
            status: healthScore >= 80 ? 'HEALTHY' : healthScore >= 60 ? 'WARNING' : 'CRITICAL',
            metrics: {
                activeSessions: realTimeData.activeSessions,
                recentLogins: realTimeData.recentLogins,
                securityEvents: realTimeData.recentSecurityEvents,
                suspiciousLogins: realTimeData.suspiciousLogins,
                criticalEvents,
                highSeverityEvents,
                unresolvedEvents,
            },
            recommendations: this.generateSecurityRecommendations({
                healthScore,
                criticalEvents,
                highSeverityEvents,
                unresolvedEvents,
                suspiciousLogins: realTimeData.suspiciousLogins,
            }),
        };
    }
    generateSecurityRecommendations(metrics) {
        const recommendations = [];
        if (metrics.criticalEvents > 0) {
            recommendations.push('Immediate attention required: Critical security events detected');
        }
        if (metrics.highSeverityEvents > 5) {
            recommendations.push('Review and resolve high-severity security events');
        }
        if (metrics.unresolvedEvents > 10) {
            recommendations.push('Large backlog of unresolved security events - consider increasing monitoring resources');
        }
        if (metrics.suspiciousLogins > 10) {
            recommendations.push('High number of suspicious logins detected - review authentication policies');
        }
        if (metrics.healthScore < 60) {
            recommendations.push('Overall security health is poor - implement additional security measures');
        }
        if (recommendations.length === 0) {
            recommendations.push('Security posture is healthy - continue monitoring');
        }
        return recommendations;
    }
};
exports.UserActivityController = UserActivityController;
__decorate([
    (0, common_1.Get)('dashboard'),
    (0, swagger_1.ApiOperation)({ summary: 'Get activity dashboard data' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Dashboard data retrieved successfully' }),
    __param(0, (0, common_1.Query)('days')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UserActivityController.prototype, "getDashboardData", null);
__decorate([
    (0, common_1.Get)('real-time'),
    (0, swagger_1.ApiOperation)({ summary: 'Get real-time monitoring data' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Real-time data retrieved successfully' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], UserActivityController.prototype, "getRealTimeMonitoring", null);
__decorate([
    (0, common_1.Get)('sessions'),
    (0, swagger_1.ApiOperation)({ summary: 'Get user sessions' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Sessions retrieved successfully' }),
    __param(0, (0, common_1.Query)('limit')),
    __param(1, (0, common_1.Query)('status')),
    __param(2, (0, common_1.Query)('userId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], UserActivityController.prototype, "getSessions", null);
__decorate([
    (0, common_1.Get)('sessions/:id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get session details' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Session details retrieved successfully' }),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UserActivityController.prototype, "getSessionDetails", null);
__decorate([
    (0, common_1.Post)('sessions/:id/terminate'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Terminate user session' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Session terminated successfully' }),
    (0, roles_decorator_1.Roles)('SUPER_ADMIN', 'ADMIN', 'COMPLIANCE_OFFICER'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Body)('adminId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String]),
    __metadata("design:returntype", Promise)
], UserActivityController.prototype, "terminateSession", null);
__decorate([
    (0, common_1.Get)('security-events'),
    (0, swagger_1.ApiOperation)({ summary: 'Get security events' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Security events retrieved successfully' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UserActivityController.prototype, "getSecurityEvents", null);
__decorate([
    (0, common_1.Post)('security-events/:id/resolve'),
    (0, common_1.HttpCode)(common_1.HttpStatus.OK),
    (0, swagger_1.ApiOperation)({ summary: 'Resolve security event' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Security event resolved successfully' }),
    (0, roles_decorator_1.Roles)('SUPER_ADMIN', 'ADMIN', 'COMPLIANCE_OFFICER'),
    __param(0, (0, common_1.Param)('id', common_1.ParseUUIDPipe)),
    __param(1, (0, common_1.Body)('resolverId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], UserActivityController.prototype, "resolveSecurityEvent", null);
__decorate([
    (0, common_1.Get)('analytics/login-trends'),
    (0, swagger_1.ApiOperation)({ summary: 'Get login trends analytics' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Login trends retrieved successfully' }),
    __param(0, (0, common_1.Query)('days')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UserActivityController.prototype, "getLoginTrends", null);
__decorate([
    (0, common_1.Get)('analytics/geographic'),
    (0, swagger_1.ApiOperation)({ summary: 'Get geographic distribution analytics' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Geographic data retrieved successfully' }),
    __param(0, (0, common_1.Query)('hours')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UserActivityController.prototype, "getGeographicAnalytics", null);
__decorate([
    (0, common_1.Get)('analytics/risk-assessment'),
    (0, swagger_1.ApiOperation)({ summary: 'Get risk assessment analytics' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Risk assessment retrieved successfully' }),
    __param(0, (0, common_1.Query)('hours')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UserActivityController.prototype, "getRiskAssessment", null);
__decorate([
    (0, common_1.Get)('analytics/session-duration'),
    (0, swagger_1.ApiOperation)({ summary: 'Get session duration analytics' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Session duration data retrieved successfully' }),
    __param(0, (0, common_1.Query)('days')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], UserActivityController.prototype, "getSessionDurationAnalytics", null);
__decorate([
    (0, common_1.Get)('export/activity-logs'),
    (0, swagger_1.ApiOperation)({ summary: 'Export activity logs' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Activity logs exported successfully' }),
    (0, roles_decorator_1.Roles)('SUPER_ADMIN', 'ADMIN', 'COMPLIANCE_OFFICER'),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], UserActivityController.prototype, "exportActivityLogs", null);
__decorate([
    (0, common_1.Get)('health/security'),
    (0, swagger_1.ApiOperation)({ summary: 'Get security health metrics' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Security health metrics retrieved successfully' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], UserActivityController.prototype, "getSecurityHealth", null);
exports.UserActivityController = UserActivityController = UserActivityController_1 = __decorate([
    (0, swagger_1.ApiTags)('Admin - User Activity'),
    (0, common_1.Controller)('admin/user-activity'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard, ip_whitelist_guard_1.IpWhitelistGuard),
    (0, swagger_1.ApiBearerAuth)(),
    (0, roles_decorator_1.Roles)('SUPER_ADMIN', 'ADMIN', 'COMPLIANCE_OFFICER', 'ANALYST'),
    __metadata("design:paramtypes", [user_activity_service_1.UserActivityService])
], UserActivityController);
//# sourceMappingURL=user-activity.controller.js.map