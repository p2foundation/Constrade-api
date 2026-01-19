"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WinstonLoggerService = void 0;
const common_1 = require("@nestjs/common");
const winston = __importStar(require("winston"));
const DailyRotateFile = require("winston-daily-rotate-file");
let WinstonLoggerService = class WinstonLoggerService {
    logger;
    context;
    constructor(context) {
        this.context = context;
        this.logger = this.createLogger();
    }
    createLogger() {
        const env = process.env.NODE_ENV || 'development';
        const logLevel = process.env.LOG_LEVEL || (env === 'production' ? 'info' : 'debug');
        const formats = [
            winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
            winston.format.errors({ stack: true }),
            winston.format.splat(),
            winston.format.json(),
        ];
        const consoleFormat = winston.format.combine(winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }), winston.format.ms(), winston.format.errors({ stack: true }), winston.format.colorize({ all: true }), winston.format.printf((info) => {
            const { timestamp, level, message, context, trace, correlationId, userId, ip, ...meta } = info;
            let log = `${timestamp} [${context || 'Application'}] ${level}: ${message}`;
            if (correlationId) {
                log += ` [CID: ${correlationId}]`;
            }
            if (userId) {
                log += ` [User: ${userId}]`;
            }
            if (ip) {
                log += ` [IP: ${ip}]`;
            }
            if (Object.keys(meta).length > 0) {
                log += ` ${JSON.stringify(meta)}`;
            }
            if (trace) {
                log += `\n${trace}`;
            }
            return log;
        }));
        const fileFormat = winston.format.combine(...formats);
        const transports = [
            new winston.transports.Console({
                format: consoleFormat,
            }),
        ];
        if (env === 'production' || process.env.ENABLE_FILE_LOGGING === 'true') {
            transports.push(new DailyRotateFile({
                filename: 'logs/application-%DATE%.log',
                datePattern: 'YYYY-MM-DD',
                zippedArchive: true,
                maxSize: '20m',
                maxFiles: '14d',
                format: fileFormat,
                level: logLevel,
            }));
            transports.push(new DailyRotateFile({
                filename: 'logs/error-%DATE%.log',
                datePattern: 'YYYY-MM-DD',
                zippedArchive: true,
                maxSize: '20m',
                maxFiles: '30d',
                format: fileFormat,
                level: 'error',
            }));
            transports.push(new DailyRotateFile({
                filename: 'logs/http-%DATE%.log',
                datePattern: 'YYYY-MM-DD',
                zippedArchive: true,
                maxSize: '20m',
                maxFiles: '7d',
                format: fileFormat,
                level: 'http',
            }));
            transports.push(new DailyRotateFile({
                filename: 'logs/audit-%DATE%.log',
                datePattern: 'YYYY-MM-DD',
                zippedArchive: true,
                maxSize: '20m',
                maxFiles: '90d',
                format: fileFormat,
                level: 'warn',
            }));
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
    log(message, context) {
        this.logger.info(message, { context: context || this.context });
    }
    error(message, trace, context) {
        this.logger.error(message, { trace, context: context || this.context });
    }
    warn(message, context) {
        this.logger.warn(message, { context: context || this.context });
    }
    debug(message, context) {
        this.logger.debug(message, { context: context || this.context });
    }
    verbose(message, context) {
        this.logger.verbose(message, { context: context || this.context });
    }
    logHttp(data) {
        const level = data.statusCode >= 500 ? 'error' : data.statusCode >= 400 ? 'warn' : 'http';
        this.logger.log(level, `${data.method} ${data.url} - ${data.statusCode}`, {
            context: 'HTTP',
            ...data,
        });
    }
    logAudit(data) {
        this.logger.warn(`AUDIT: ${data.action} on ${data.entityType}:${data.entityId}`, {
            context: 'AUDIT',
            ...data,
        });
    }
    logSecurity(data) {
        const level = data.severity === 'CRITICAL' || data.severity === 'HIGH' ? 'error' : 'warn';
        this.logger.log(level, `SECURITY: ${data.event}`, {
            context: 'SECURITY',
            ...data,
        });
    }
    logBusiness(data) {
        this.logger.info(`BUSINESS: ${data.event}`, {
            context: 'BUSINESS',
            ...data,
        });
    }
};
exports.WinstonLoggerService = WinstonLoggerService;
exports.WinstonLoggerService = WinstonLoggerService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [String])
], WinstonLoggerService);
//# sourceMappingURL=winston-logger.service.js.map