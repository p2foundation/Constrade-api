import { Injectable, LoggerService as NestLoggerService } from '@nestjs/common';
import * as winston from 'winston';
import DailyRotateFile = require('winston-daily-rotate-file');

@Injectable()
export class WinstonLoggerService implements NestLoggerService {
  private logger: winston.Logger;
  private context?: string;

  constructor(context?: string) {
    this.context = context;
    this.logger = this.createLogger();
  }

  private createLogger(): winston.Logger {
    const env = process.env.NODE_ENV || 'development';
    const logLevel = process.env.LOG_LEVEL || (env === 'production' ? 'info' : 'debug');

    const formats = [
      winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
      winston.format.errors({ stack: true }),
      winston.format.splat(),
      winston.format.json(),
    ];

    // Console format for development
    const consoleFormat = winston.format.combine(
      winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
      winston.format.ms(),
      winston.format.errors({ stack: true }),
      winston.format.colorize({ all: true }),
      winston.format.printf((info) => {
        const { timestamp, level, message, context, trace, correlationId, userId, ip, ...meta } = info;
        
        let log = `${timestamp} [${context || 'Application'}] ${level}: ${message}`;
        
        // Add correlation ID if present
        if (correlationId) {
          log += ` [CID: ${correlationId}]`;
        }
        
        // Add user context if present
        if (userId) {
          log += ` [User: ${userId}]`;
        }
        
        // Add IP if present
        if (ip) {
          log += ` [IP: ${ip}]`;
        }
        
        // Add additional metadata
        if (Object.keys(meta).length > 0) {
          log += ` ${JSON.stringify(meta)}`;
        }
        
        // Add stack trace if present
        if (trace) {
          log += `\n${trace}`;
        }
        
        return log;
      }),
    );

    // File format for production (structured JSON)
    const fileFormat = winston.format.combine(...formats);

    const transports: winston.transport[] = [
      // Console transport
      new winston.transports.Console({
        format: consoleFormat,
      }),
    ];

    // Add file transports in production or if explicitly enabled
    if (env === 'production' || process.env.ENABLE_FILE_LOGGING === 'true') {
      // All logs
      transports.push(
        new DailyRotateFile({
          filename: 'logs/application-%DATE%.log',
          datePattern: 'YYYY-MM-DD',
          zippedArchive: true,
          maxSize: '20m',
          maxFiles: '14d',
          format: fileFormat,
          level: logLevel,
        }),
      );

      // Error logs
      transports.push(
        new DailyRotateFile({
          filename: 'logs/error-%DATE%.log',
          datePattern: 'YYYY-MM-DD',
          zippedArchive: true,
          maxSize: '20m',
          maxFiles: '30d',
          format: fileFormat,
          level: 'error',
        }),
      );

      // HTTP logs (requests/responses)
      transports.push(
        new DailyRotateFile({
          filename: 'logs/http-%DATE%.log',
          datePattern: 'YYYY-MM-DD',
          zippedArchive: true,
          maxSize: '20m',
          maxFiles: '7d',
          format: fileFormat,
          level: 'http',
        }),
      );

      // Audit logs (business-critical operations)
      transports.push(
        new DailyRotateFile({
          filename: 'logs/audit-%DATE%.log',
          datePattern: 'YYYY-MM-DD',
          zippedArchive: true,
          maxSize: '20m',
          maxFiles: '90d', // Keep audit logs for 90 days
          format: fileFormat,
          level: 'warn', // Audit logs are typically warn level or higher
        }),
      );
    }

    return winston.createLogger({
      level: logLevel,
      transports,
      exceptionHandlers: [
        new winston.transports.File({ filename: 'logs/exceptions.log' }),
      ],
      rejectionHandlers: [
        new winston.transports.File({ filename: 'logs/rejections.log' }),
      ],
    });
  }

  log(message: string, context?: string): void {
    this.logger.info(message, { context: context || this.context });
  }

  error(message: string, trace?: string, context?: string): void {
    this.logger.error(message, { trace, context: context || this.context });
  }

  warn(message: string, context?: string): void {
    this.logger.warn(message, { context: context || this.context });
  }

  debug(message: string, context?: string): void {
    this.logger.debug(message, { context: context || this.context });
  }

  verbose(message: string, context?: string): void {
    this.logger.verbose(message, { context: context || this.context });
  }

  // Custom methods for structured logging
  logHttp(data: {
    method: string;
    url: string;
    statusCode: number;
    duration: number;
    userId?: string;
    ip?: string;
    userAgent?: string;
    correlationId?: string;
    requestBody?: any;
    responseBody?: any;
    error?: string;
  }): void {
    const level = data.statusCode >= 500 ? 'error' : data.statusCode >= 400 ? 'warn' : 'http';
    
    this.logger.log(level, `${data.method} ${data.url} - ${data.statusCode}`, {
      context: 'HTTP',
      ...data,
    });
  }

  logAudit(data: {
    action: string;
    userId?: string;
    entityType: string;
    entityId: string;
    oldValue?: any;
    newValue?: any;
    ip?: string;
    userAgent?: string;
    correlationId?: string;
    severity?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  }): void {
    this.logger.warn(`AUDIT: ${data.action} on ${data.entityType}:${data.entityId}`, {
      context: 'AUDIT',
      ...data,
    });
  }

  logSecurity(data: {
    event: string;
    userId?: string;
    ip?: string;
    userAgent?: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    details?: any;
    correlationId?: string;
  }): void {
    const level = data.severity === 'CRITICAL' || data.severity === 'HIGH' ? 'error' : 'warn';
    
    this.logger.log(level, `SECURITY: ${data.event}`, {
      context: 'SECURITY',
      ...data,
    });
  }

  logBusiness(data: {
    event: string;
    category: 'AUCTION' | 'BID' | 'TRADE' | 'PAYMENT' | 'SETTLEMENT' | 'KYC' | 'OTHER';
    userId?: string;
    entityId?: string;
    amount?: number;
    metadata?: any;
    correlationId?: string;
  }): void {
    this.logger.info(`BUSINESS: ${data.event}`, {
      context: 'BUSINESS',
      ...data,
    });
  }
}
