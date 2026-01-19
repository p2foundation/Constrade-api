import { Injectable, OnModuleInit, OnModuleDestroy, Logger } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  constructor(private configService: ConfigService) {
    super({
      log: [
        { emit: 'event', level: 'query' },
        { emit: 'event', level: 'error' },
        { emit: 'event', level: 'info' },
        { emit: 'event', level: 'warn' },
      ],
    });

    // Log database connection events
    this.$on('query' as never, (e: any) => {
      this.logger.debug(`Query: ${e.query} - Params: ${e.params} - Duration: ${e.duration}ms`);
    });

    this.$on('error' as never, (e: any) => {
      this.logger.error(`Database error: ${e.message}`, e.stack);
    });
  }

  async onModuleInit() {
    // Make database connection non-blocking during startup
    // This allows the server to start even when database is unreachable
    try {
      // Set a timeout for database connection
      const connectPromise = this.$connect();
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Database connection timeout')), 5000)
      );
      
      await Promise.race([connectPromise, timeoutPromise]);
      
      // Get database connection info for logging
      const databaseProvider = this.configService.get<string>('DATABASE_PROVIDER');
      const databaseUrl = this.configService.get<string>('DATABASE_URL');
      
      // Parse database URL to show connection details (mask password)
      let connectionInfo = '';
      if (databaseUrl) {
        const url = new URL(databaseUrl);
        const host = url.hostname;
        const port = url.port;
        const username = url.username;
        
        if (host.includes('supabase')) {
          connectionInfo = `\x1b[32m🟢 SUPABASE\x1b[0m - ${username}@${host}:${port}`;
        } else {
          connectionInfo = `\x1b[34m🔵 LOCAL POSTGRESQL\x1b[0m - ${username}@${host}:${port}`;
        }
      }
      
      this.logger.log(`\n╔══════════════════════════════════════════════════════════════╗`);
      this.logger.log(`║ 🚀 DATABASE CONNECTION ESTABLISHED                        ║`);
      this.logger.log(`╠══════════════════════════════════════════════════════════════╣`);
      this.logger.log(`║ Provider: ${databaseProvider || 'Unknown'}`);
      this.logger.log(`║ Connection: ${connectionInfo}`);
      this.logger.log(`╚══════════════════════════════════════════════════════════════╝\n`);
      
    } catch (error) {
      this.logger.warn('\n⚠️  Database connection failed during startup - server will continue with degraded functionality');
      this.logger.warn('Admin dashboard will use mock data until database is available');
      // Don't throw error - allow server to start
    }
  }

  async onModuleDestroy() {
    try {
      await this.$disconnect();
      this.logger.log('Successfully disconnected from the database');
    } catch (error) {
      this.logger.error('Error disconnecting from the database', error);
      throw error;
    }
  }

  async enableShutdownHooks(app: any) {
    // Handle process termination signals
    process.on('SIGINT', async () => {
      this.logger.log('SIGINT received. Closing application...');
      await this.$disconnect();
      process.exit(0);
    });

    process.on('SIGTERM', async () => {
      this.logger.log('SIGTERM received. Closing application...');
      await this.$disconnect();
      process.exit(0);
    });
  }
}
