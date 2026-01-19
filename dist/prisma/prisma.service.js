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
var PrismaService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrismaService = void 0;
const common_1 = require("@nestjs/common");
const client_1 = require("@prisma/client");
const config_1 = require("@nestjs/config");
let PrismaService = PrismaService_1 = class PrismaService extends client_1.PrismaClient {
    configService;
    logger = new common_1.Logger(PrismaService_1.name);
    constructor(configService) {
        super({
            log: [
                { emit: 'event', level: 'query' },
                { emit: 'event', level: 'error' },
                { emit: 'event', level: 'info' },
                { emit: 'event', level: 'warn' },
            ],
        });
        this.configService = configService;
        this.$on('query', (e) => {
            this.logger.debug(`Query: ${e.query} - Params: ${e.params} - Duration: ${e.duration}ms`);
        });
        this.$on('error', (e) => {
            this.logger.error(`Database error: ${e.message}`, e.stack);
        });
    }
    async onModuleInit() {
        try {
            const connectPromise = this.$connect();
            const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error('Database connection timeout')), 5000));
            await Promise.race([connectPromise, timeoutPromise]);
            const databaseProvider = this.configService.get('DATABASE_PROVIDER');
            const databaseUrl = this.configService.get('DATABASE_URL');
            let connectionInfo = '';
            if (databaseUrl) {
                const url = new URL(databaseUrl);
                const host = url.hostname;
                const port = url.port;
                const username = url.username;
                if (host.includes('supabase')) {
                    connectionInfo = `\x1b[32m🟢 SUPABASE\x1b[0m - ${username}@${host}:${port}`;
                }
                else {
                    connectionInfo = `\x1b[34m🔵 LOCAL POSTGRESQL\x1b[0m - ${username}@${host}:${port}`;
                }
            }
            this.logger.log(`\n╔══════════════════════════════════════════════════════════════╗`);
            this.logger.log(`║ 🚀 DATABASE CONNECTION ESTABLISHED                        ║`);
            this.logger.log(`╠══════════════════════════════════════════════════════════════╣`);
            this.logger.log(`║ Provider: ${databaseProvider || 'Unknown'}`);
            this.logger.log(`║ Connection: ${connectionInfo}`);
            this.logger.log(`╚══════════════════════════════════════════════════════════════╝\n`);
        }
        catch (error) {
            this.logger.warn('\n⚠️  Database connection failed during startup - server will continue with degraded functionality');
            this.logger.warn('Admin dashboard will use mock data until database is available');
        }
    }
    async onModuleDestroy() {
        try {
            await this.$disconnect();
            this.logger.log('Successfully disconnected from the database');
        }
        catch (error) {
            this.logger.error('Error disconnecting from the database', error);
            throw error;
        }
    }
    async enableShutdownHooks(app) {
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
};
exports.PrismaService = PrismaService;
exports.PrismaService = PrismaService = PrismaService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], PrismaService);
//# sourceMappingURL=prisma.service.js.map