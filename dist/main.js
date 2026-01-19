"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("./prisma/prisma.service");
const helmet_1 = __importDefault(require("helmet"));
const logging_interceptor_1 = require("./common/interceptors/logging.interceptor");
const audit_interceptor_1 = require("./common/interceptors/audit.interceptor");
const rate_limit_guard_1 = require("./common/guards/rate-limit.guard");
const swagger_1 = require("@nestjs/swagger");
const logger = new common_1.Logger('Bootstrap');
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule, {
        bufferLogs: true,
    });
    const prismaService = app.get(prisma_service_1.PrismaService);
    app.setGlobalPrefix('api/v1');
    const corsOrigins = process.env.CORS_ORIGINS;
    app.enableCors({
        origin: corsOrigins
            ? corsOrigins.split(',').map(origin => origin.trim()).filter(Boolean)
            : true,
        credentials: true,
    });
    app.use((0, helmet_1.default)());
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
    }));
    app.useGlobalGuards(new rate_limit_guard_1.RateLimitGuard());
    app.useGlobalInterceptors(new logging_interceptor_1.LoggingInterceptor(), new audit_interceptor_1.AuditInterceptor(prismaService));
    await prismaService.enableShutdownHooks(app);
    logger.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
    logger.log(`📝 Log Level: ${process.env.LOG_LEVEL || 'debug'}`);
    logger.log(`💾 File Logging: ${process.env.ENABLE_FILE_LOGGING === 'true' ? 'Enabled' : 'Disabled'}`);
    const config = new swagger_1.DocumentBuilder()
        .setTitle('Constant Treasury API')
        .setDescription('Ghana\'s premier digital platform for government securities trading and investment. This API provides endpoints for user authentication, auction participation, portfolio management, and administrative operations.')
        .setVersion('2.0.0')
        .setContact('Constant Capital Ghana', 'https://constantcap.com.gh', 'support@constantcap.com.gh')
        .setLicense('MIT', 'https://opensource.org/licenses/MIT')
        .addBearerAuth({
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token',
        in: 'header',
    }, 'JWT-auth')
        .addTag('Authentication', 'User authentication and authorization endpoints')
        .addTag('Users', 'User profile and account management')
        .addTag('Auctions', 'Treasury auction participation and bidding')
        .addTag('Trading', 'Secondary market trading operations')
        .addTag('Portfolio', 'Portfolio holdings and performance data')
        .addTag('Notifications', 'In-app and email notifications')
        .addTag('Admin', 'Administrative operations and system management')
        .addTag('BoG Compliance', 'Bank of Ghana compliance and regulatory reporting')
        .addServer('http://localhost:3001', 'Development Server')
        .addServer('https://api.constanttreasury.com', 'Production Server')
        .build();
    const document = swagger_1.SwaggerModule.createDocument(app, config);
    swagger_1.SwaggerModule.setup('api/docs', app, document, {
        swaggerOptions: {
            persistAuthorization: true,
            displayRequestDuration: true,
            filter: true,
            showExtensions: true,
            showCommonExtensions: true,
            docExpansion: 'none',
            defaultModelsExpandDepth: 2,
            defaultModelExpandDepth: 2,
        },
        customSiteTitle: 'Constant Treasury API Documentation',
        customfavIcon: '/favicon.ico',
        customCss: `
      .topbar-wrapper img { content: url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHJlY3Qgd2lkdGg9IjMyIiBoZWlnaHQ9IjMyIiByeD0iOCIgZmlsbD0idXJsKCNncmFkaWVudDApIi8+CjxwYXRoIGQ9Ik04IDE2SDE2VjI0SDhWMTZaIiBmaWxsPSJ3aGl0ZSIvPgo8cGF0aCBkPSJNMTYgOEgyNFYxNkgxNlY4WiIgZmlsbD0id2hpdGUiLz4KPGRlZnM+CjxsaW5lYXJHcmFkaWVudCBpZD0iZ3JhZGllbnQwIiB4MT0iMCIgeTE9IjAiIHgyPSIzMiIgeTI9IjMyIiBncmFkaWVudFVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+CjxzdG9wIHN0b3AtY29sb3I9IiNGOTczMTYiLz4KPHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjRUE1ODBDIi8+CjwvbGluZWFyR3JhZGllbnQ+CjwvZGVmcz4KPC9zdmc+'); }
      .swagger-ui .topbar { background-color: #f97316; }
      .swagger-ui .topbar-wrapper .link { color: white; }
    `,
    });
    const port = process.env.PORT ?? 3001;
    await app.listen(port);
    logger.log(`🚀 Application is running on: http://localhost:${port}`);
    logger.log(`📚 Swagger Documentation available at: http://localhost:${port}/api/docs`);
    try {
        await getDbStatus(prismaService);
    }
    catch (error) {
        logger.warn('⚠️  Database connection failed during startup - continuing with degraded functionality');
        logger.warn('Admin dashboard will use mock data until database is available');
    }
}
async function getDbStatus(prisma) {
    try {
        await prisma.$queryRaw `SELECT 1`;
        logger.log('📊 Database connection status: ✅ Connected');
        return true;
    }
    catch (error) {
        logger.error('❌ Database connection error', error);
        return false;
    }
}
bootstrap().catch(err => {
    logger.error('Fatal error during application startup', err);
    process.exit(1);
});
//# sourceMappingURL=main.js.map