import {
  Controller,
  Get,
  Post,
  Query,
  Param,
  Body,
  UseGuards,
  HttpStatus,
  HttpCode,
  ParseUUIDPipe,
  Logger,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { UserActivityService } from '../user-activity/user-activity.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { IpWhitelistGuard } from '../common/guards/ip-whitelist.guard';
import { AuditLog } from '@prisma/client';

@ApiTags('Admin - User Activity')
@Controller('admin/user-activity')
@UseGuards(JwtAuthGuard, RolesGuard, IpWhitelistGuard)
@ApiBearerAuth()
@Roles('SUPER_ADMIN', 'ADMIN', 'COMPLIANCE_OFFICER', 'ANALYST')
export class UserActivityController {
  private readonly logger = new Logger(UserActivityController.name);

  constructor(private readonly activityService: UserActivityService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get activity dashboard data' })
  @ApiResponse({ status: 200, description: 'Dashboard data retrieved successfully' })
  async getDashboardData(@Query('days') days: string = '30') {
    const daysNum = parseInt(days) || 30;
    return this.activityService.getActivityMetrics(daysNum);
  }

  @Get('real-time')
  @ApiOperation({ summary: 'Get real-time monitoring data' })
  @ApiResponse({ status: 200, description: 'Real-time data retrieved successfully' })
  async getRealTimeMonitoring() {
    return this.activityService.getRealTimeMonitoring();
  }

  @Get('sessions')
  @ApiOperation({ summary: 'Get user sessions' })
  @ApiResponse({ status: 200, description: 'Sessions retrieved successfully' })
  async getSessions(
    @Query('limit') limit: string = '100',
    @Query('status') status: string,
    @Query('userId') userId: string,
  ) {
    const limitNum = parseInt(limit) || 100;
    
    if (userId) {
      return this.activityService.getUserSessions(userId, limitNum);
    }
    
    return this.activityService.getActiveSessions(limitNum);
  }

  @Get('sessions/:id')
  @ApiOperation({ summary: 'Get session details' })
  @ApiResponse({ status: 200, description: 'Session details retrieved successfully' })
  async getSessionDetails(@Param('id', ParseUUIDPipe) sessionId: string) {
    // Implementation would fetch detailed session information
    return this.activityService.getUserSessions('', 1); // Placeholder
  }

  @Post('sessions/:id/terminate')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Terminate user session' })
  @ApiResponse({ status: 200, description: 'Session terminated successfully' })
  @Roles('SUPER_ADMIN', 'ADMIN', 'COMPLIANCE_OFFICER')
  async terminateSession(
    @Param('id', ParseUUIDPipe) sessionId: string,
    @Body() body: { reason: string },
    @Body('adminId') adminId: string,
  ) {
    return this.activityService.terminateSession(
      sessionId,
      body.reason || 'ADMIN_TERMINATION',
      adminId,
    );
  }

  @Get('security-events')
  @ApiOperation({ summary: 'Get security events' })
  @ApiResponse({ status: 200, description: 'Security events retrieved successfully' })
  async getSecurityEvents(@Query() filters: {
    severity?: string;
    eventType?: string;
    resolved?: string;
    startDate?: string;
    endDate?: string;
    limit?: string;
  }) {
    const parsedFilters = {
      ...filters,
      limit: filters.limit ? parseInt(filters.limit) : undefined,
      startDate: filters.startDate ? new Date(filters.startDate) : undefined,
      endDate: filters.endDate ? new Date(filters.endDate) : undefined,
      resolved: filters.resolved !== undefined ? filters.resolved === 'true' : undefined,
    };

    return this.activityService.getSecurityEvents(parsedFilters);
  }

  @Post('security-events/:id/resolve')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Resolve security event' })
  @ApiResponse({ status: 200, description: 'Security event resolved successfully' })
  @Roles('SUPER_ADMIN', 'ADMIN', 'COMPLIANCE_OFFICER')
  async resolveSecurityEvent(
    @Param('id', ParseUUIDPipe) eventId: string,
    @Body('resolverId') resolverId: string,
  ) {
    return this.activityService.resolveSecurityEvent(eventId, resolverId);
  }

  @Get('analytics/login-trends')
  @ApiOperation({ summary: 'Get login trends analytics' })
  @ApiResponse({ status: 200, description: 'Login trends retrieved successfully' })
  async getLoginTrends(@Query('days') days: string = '30') {
    const daysNum = parseInt(days) || 30;
    const metrics = await this.activityService.getActivityMetrics(daysNum);
    
    // Process data for charts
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

  @Get('analytics/geographic')
  @ApiOperation({ summary: 'Get geographic distribution analytics' })
  @ApiResponse({ status: 200, description: 'Geographic data retrieved successfully' })
  async getGeographicAnalytics(@Query('hours') hours: string = '24') {
    const hoursNum = parseInt(hours) || 24;
    const realTimeData = await this.activityService.getRealTimeMonitoring();
    
    return {
      topCountries: realTimeData.topCountries,
      timeframe: `${hoursNum} hours`,
      timestamp: realTimeData.timestamp,
    };
  }

  @Get('analytics/risk-assessment')
  @ApiOperation({ summary: 'Get risk assessment analytics' })
  @ApiResponse({ status: 200, description: 'Risk assessment retrieved successfully' })
  async getRiskAssessment(@Query('hours') hours: string = '24') {
    const hoursNum = parseInt(hours) || 24;
    const realTimeData = await this.activityService.getRealTimeMonitoring();
    
    // Get detailed risk events
    const securityEvents = await this.activityService.getSecurityEvents({
      startDate: new Date(Date.now() - hoursNum * 60 * 60 * 1000),
      limit: 100,
    });

    const riskBySeverity = securityEvents.reduce((acc, event) => {
      acc[event.severity] = (acc[event.severity] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const riskByType = securityEvents.reduce((acc, event) => {
      acc[event.eventType] = (acc[event.eventType] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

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

  @Get('analytics/session-duration')
  @ApiOperation({ summary: 'Get session duration analytics' })
  @ApiResponse({ status: 200, description: 'Session duration data retrieved successfully' })
  async getSessionDurationAnalytics(@Query('days') days: string = '7') {
    // Implementation would analyze session duration patterns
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

  @Get('export/activity-logs')
  @ApiOperation({ summary: 'Export activity logs' })
  @ApiResponse({ status: 200, description: 'Activity logs exported successfully' })
  @Roles('SUPER_ADMIN', 'ADMIN', 'COMPLIANCE_OFFICER')
  async exportActivityLogs(@Query() filters: {
    startDate?: string;
    endDate?: string;
    eventType?: string;
    format?: string;
  }) {
    const startDate = filters.startDate ? new Date(filters.startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const endDate = filters.endDate ? new Date(filters.endDate) : new Date();
    
    const securityEvents = await this.activityService.getSecurityEvents({
      startDate,
      endDate,
      eventType: filters.eventType,
      limit: 10000,
    });

    // Format for export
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

  @Get('health/security')
  @ApiOperation({ summary: 'Get security health metrics' })
  @ApiResponse({ status: 200, description: 'Security health metrics retrieved successfully' })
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

  private generateSecurityRecommendations(metrics: any): string[] {
    const recommendations: string[] = [];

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
}
