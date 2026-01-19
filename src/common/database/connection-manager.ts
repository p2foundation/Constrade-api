/**
 * Database Connection Manager with Retry Logic
 * Handles connection retries and timeouts for production Supabase usage
 */

import { databaseManager } from './database.config';

export interface ConnectionOptions {
  maxRetries?: number;
  retryDelay?: number;
  timeout?: number;
  usePooling?: boolean;
}

export class DatabaseConnectionManager {
  private static instance: DatabaseConnectionManager;
  private prisma: any = null;
  private isConnected: boolean = false;
  private connectionAttempts: number = 0;

  private constructor() {}

  public static getInstance(): DatabaseConnectionManager {
    if (!DatabaseConnectionManager.instance) {
      DatabaseConnectionManager.instance = new DatabaseConnectionManager();
    }
    return DatabaseConnectionManager.instance;
  }

  public async getConnection(options: ConnectionOptions = {}): Promise<any> {
    const {
      maxRetries = 3,
      retryDelay = 1000,
      timeout = 30000,
      usePooling = true
    } = options;

    if (this.prisma && this.isConnected) {
      return this.prisma;
    }

    const { PrismaClient } = require('@prisma/client');
    const databaseUrl = usePooling && databaseManager.isSupabase() 
      ? databaseManager.getDatabaseUrl()
      : databaseManager.getDirectDatabaseUrl();

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        this.connectionAttempts = attempt;
        
        this.prisma = new PrismaClient({
          datasources: {
            db: {
              url: databaseUrl
            }
          },
          log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
          errorFormat: 'pretty'
        });

        // Test connection with timeout
        await Promise.race([
          this.prisma.$connect(),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Connection timeout')), timeout)
          )
        ]);

        // Test basic query
        await this.prisma.$queryRaw`SELECT 1 as test`;
        
        this.isConnected = true;
        console.log(`✅ Database connected (attempt ${attempt})`);
        return this.prisma;

      } catch (error) {
        console.warn(`❌ Connection attempt ${attempt} failed: ${error.message}`);
        
        if (this.prisma) {
          try {
            await this.prisma.$disconnect();
          } catch (disconnectError) {
            console.error('Error disconnecting:', disconnectError.message);
          }
          this.prisma = null;
        }

        if (attempt < maxRetries) {
          const delay = retryDelay * Math.pow(2, attempt - 1); // Exponential backoff
          console.log(`⏳ Retrying in ${delay}ms...`);
          await new Promise(resolve => setTimeout(resolve, delay));
        } else {
          throw new Error(`Failed to connect after ${maxRetries} attempts: ${error.message}`);
        }
      }
    }

    throw new Error('Connection failed');
  }

  public async disconnect(): Promise<void> {
    if (this.prisma) {
      try {
        await this.prisma.$disconnect();
        this.prisma = null;
        this.isConnected = false;
        console.log('✅ Database disconnected');
      } catch (error) {
        console.error('❌ Error disconnecting:', error.message);
        throw error;
      }
    }
  }

  public async healthCheck(): Promise<{
    connected: boolean;
    latency?: number;
    error?: string;
  }> {
    if (!this.prisma || !this.isConnected) {
      return { connected: false, error: 'Not connected' };
    }

    try {
      const start = Date.now();
      await this.prisma.$queryRaw`SELECT 1 as health_check`;
      const latency = Date.now() - start;
      
      return { connected: true, latency };
    } catch (error) {
      return { connected: false, error: error.message };
    }
  }

  public async executeWithRetry<T>(
    operation: (prisma: any) => Promise<T>,
    options: ConnectionOptions = {}
  ): Promise<T> {
    const { maxRetries = 3, retryDelay = 1000 } = options;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        const prisma = await this.getConnection(options);
        return await operation(prisma);
      } catch (error) {
        // Don't retry on validation errors or unique constraint violations
        if (error.code === 'P2002' || error.code === 'P2025') {
          throw error;
        }

        if (attempt < maxRetries) {
          const delay = retryDelay * Math.pow(2, attempt - 1);
          console.warn(`⚠️ Operation failed (attempt ${attempt}), retrying in ${delay}ms: ${error.message}`);
          await new Promise(resolve => setTimeout(resolve, delay));
        } else {
          throw new Error(`Operation failed after ${maxRetries} attempts: ${error.message}`);
        }
      }
    }

    throw new Error('Operation failed');
  }

  // Special method for BoG compliance operations with longer timeout
  public async executeBogOperation<T>(
    operation: (prisma: any) => Promise<T>,
    timeoutMs: number = 120000 // 2 minutes default for Supabase
  ): Promise<T> {
    return this.executeWithRetry(operation, {
      maxRetries: 2,
      retryDelay: 2000,
      timeout: timeoutMs
    });
  }
}

export const connectionManager = DatabaseConnectionManager.getInstance();
