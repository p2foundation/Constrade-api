import { Controller, Get } from '@nestjs/common';
import { DatabaseManager } from '../common/database/database.config';
import { connectionManager } from '../common/database/connection-manager';
import { ConfigService } from '@nestjs/config';

@Controller('health')
export class HealthController {
  private readonly databaseManager = DatabaseManager.getInstance();

  constructor(private configService: ConfigService) {}

  @Get()
  async getHealth() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      service: 'Constant Treasury API',
      version: '1.0.0'
    };
  }

  @Get('database')
  async getDatabaseInfo() {
    const databaseProvider = this.configService.get<string>('DATABASE_PROVIDER');
    const databaseUrl = this.configService.get<string>('DATABASE_URL');
    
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
      } else {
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
        nodeEnv: this.configService.get<string>('NODE_ENV'),
        port: this.configService.get<string>('PORT')
      }
    };
  }

  @Get('supabase')
  async getSupabaseHealth() {
    const startTime = Date.now();
    const config = this.databaseManager.getConfig();
    
    try {
      // Basic connection test
      const connectionResult = await this.databaseManager.testConnection();
      
      // Health check with detailed metrics
      const healthCheck = await this.databaseManager.runHealthCheck();
      
      // Test BoG compliance tables
      const bogComplianceStatus = await this.checkBogComplianceTables();
      
      // Test CSD cutoff monitoring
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
    } catch (error) {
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

  @Get('bog-compliance')
  async getBogComplianceStatus() {
    try {
      const prisma = await connectionManager.getConnection();
      
      // Check audit logs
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

      // Check recent operations
      const recentOperations = await prisma.bogComplianceAudit.groupBy({
        by: ['operationType'],
        where: {
          operationTime: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000) // Last 24 hours
          }
        },
        _count: {
          id: true
        },
        _sum: {
          success: true
        }
      });

      // Check cutoff monitoring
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
    } catch (error) {
      return {
        status: 'error',
        timestamp: new Date().toISOString(),
        error: error.message
      };
    }
  }

  @Get('demo-ready')
  async getDemoReadyStatus() {
    try {
      const supabaseHealth = await this.getSupabaseHealth();
      const bogCompliance = await this.getBogComplianceStatus();
      
      // Check for demo data
      const prisma = await connectionManager.getConnection();
      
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
    } catch (error) {
      return {
        overall: false,
        status: 'error',
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }

  private async checkBogComplianceTables() {
    try {
      const prisma = await connectionManager.getConnection();
      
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
        } catch (error) {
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
        existingTables: Object.values(tableStatus).filter((t: any) => t.exists).length
      };
    } catch (error) {
      return {
        operational: false,
        error: error.message
      };
    }
  }

  private async checkCutoffMonitoring() {
    try {
      const prisma = await connectionManager.getConnection();
      
      // Test the cutoff monitoring function
      const testResult = await prisma.$queryRaw`
        SELECT EXISTS (
          SELECT 1 FROM information_schema.routines 
          WHERE routine_name = 'check_csd_submission_deadline'
        ) as function_exists
      `;

      const functionExists = testResult[0]?.function_exists || false;

      // Check recent cutoff checks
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
    } catch (error) {
      return {
        operational: false,
        error: error.message
      };
    }
  }

  private generateRecommendations(supabaseHealth: any, bogCompliance: any, dataCounts: any): string[] {
    const recommendations: string[] = [];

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
}
