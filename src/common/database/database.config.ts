/**
 * Database Configuration Manager
 * Handles switching between local PostgreSQL and Supabase databases
 */

export interface DatabaseConfig {
  provider: 'local' | 'supabase';
  url: string;
  poolingUrl?: string;
  serviceRoleKey?: string;
  projectId?: string;
}

export class DatabaseManager {
  private static instance: DatabaseManager;
  private config: DatabaseConfig;

  private constructor() {
    this.config = this.loadConfig();
  }

  public static getInstance(): DatabaseManager {
    if (!DatabaseManager.instance) {
      DatabaseManager.instance = new DatabaseManager();
    }
    return DatabaseManager.instance;
  }

  private loadConfig(): DatabaseConfig {
    const provider = (process.env.DATABASE_PROVIDER || 'local') as 'local' | 'supabase';
    
    if (provider === 'supabase') {
      return {
        provider: 'supabase',
        url: process.env.DATABASE_URL || '',
        poolingUrl: process.env.DATABASE_URL_POOLING,
        serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
        projectId: process.env.SUPABASE_PROJECT_ID
      };
    } else {
      return {
        provider: 'local',
        url: process.env.DATABASE_URL_LOCAL || process.env.DATABASE_URL || ''
      };
    }
  }

  public getConfig(): DatabaseConfig {
    return this.config;
  }

  public getDatabaseUrl(): string {
    // Use pooling URL for Supabase in production to avoid connection limits
    if (this.config.provider === 'supabase' && this.config.poolingUrl) {
      return this.config.poolingUrl;
    }
    return this.config.url;
  }

  public getDirectDatabaseUrl(): string {
    // Use direct URL for migrations and admin operations
    return this.config.url;
  }

  public isSupabase(): boolean {
    return this.config.provider === 'supabase';
  }

  public isLocal(): boolean {
    return this.config.provider === 'local';
  }

  public getSupabaseClient() {
    if (!this.isSupabase()) {
      throw new Error('Supabase client can only be used with Supabase provider');
    }

    const { createClient } = require('@supabase/supabase-js');
    return createClient(
      `https://${this.config.projectId}.supabase.co`,
      this.config.serviceRoleKey,
      {
        db: {
          schema: 'public'
        },
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    );
  }

  public async testConnection(): Promise<{ success: boolean; message: string }> {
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
      const result = await prisma.$queryRaw`SELECT version() as version`;
      await prisma.$disconnect();

      return {
        success: true,
        message: `Connected to ${this.config.provider} database: ${JSON.stringify(result[0]).substring(0, 100)}...`
      };
    } catch (error) {
      return {
        success: false,
        message: `Failed to connect to ${this.config.provider} database: ${error.message}`
      };
    }
  }

  public async runHealthCheck(): Promise<{
    database: { success: boolean; message: string };
    extensions: { success: boolean; missing: string[] };
    tables: { success: boolean; count: number };
  }> {
    const result = {
      database: await this.testConnection(),
      extensions: { success: true, missing: [] as string[] },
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

        // Check required extensions
        const requiredExtensions = ['uuid-ossp', 'pgcrypto'];
        for (const ext of requiredExtensions) {
          const extResult = await prisma.$queryRaw`
            SELECT 1 FROM pg_extension WHERE extname = ${ext}
          `;
          if (extResult.length === 0) {
            result.extensions.missing.push(ext);
            result.extensions.success = false;
          }
        }

        // Count tables
        const tableCount = await prisma.$queryRaw`
          SELECT COUNT(*) as count FROM information_schema.tables 
          WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
        `;
        result.tables.count = parseInt(tableCount[0].count);

        await prisma.$disconnect();
      } catch (error) {
        result.extensions.success = false;
        result.tables.success = false;
      }
    }

    return result;
  }
}

// Export singleton instance
export const databaseManager = DatabaseManager.getInstance();

// Environment-specific configuration
export const config = {
  development: {
    provider: process.env.NODE_ENV === 'development' ? 'local' : 'supabase',
    logQueries: process.env.NODE_ENV === 'development',
    errorFormat: 'pretty' as const
  },
  production: {
    provider: 'supabase',
    logQueries: false,
    errorFormat: 'minimal' as const
  },
  test: {
    provider: 'local',
    logQueries: false,
    errorFormat: 'minimal' as const
  }
};
