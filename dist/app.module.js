"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const app_controller_1 = require("./app.controller");
const app_service_1 = require("./app.service");
const prisma_module_1 = require("./prisma/prisma.module");
const common_module_1 = require("./common/common.module");
const auth_module_1 = require("./auth/auth.module");
const auction_module_1 = require("./auction/auction.module");
const securities_module_1 = require("./securities/securities.module");
const kyc_module_1 = require("./kyc/kyc.module");
const portfolio_module_1 = require("./portfolio/portfolio.module");
const payment_module_1 = require("./payment/payment.module");
const admin_module_1 = require("./admin/admin.module");
const bog_module_1 = require("./bog/bog.module");
const notification_module_1 = require("./notification/notification.module");
const bank_accounts_module_1 = require("./bank-accounts/bank-accounts.module");
const trading_module_1 = require("./trading/trading.module");
const users_module_1 = require("./users/users.module");
const health_controller_1 = require("./health/health.controller");
const user_activity_module_1 = require("./user-activity/user-activity.module");
const settlement_module_1 = require("./settlement/settlement.module");
const correlation_id_middleware_1 = require("./common/middleware/correlation-id.middleware");
let AppModule = class AppModule {
    configure(consumer) {
        consumer.apply(correlation_id_middleware_1.CorrelationIdMiddleware).forRoutes('*');
    }
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
            }),
            prisma_module_1.PrismaModule,
            common_module_1.CommonModule,
            auth_module_1.AuthModule,
            auction_module_1.AuctionModule,
            securities_module_1.SecuritiesModule,
            kyc_module_1.KycModule,
            portfolio_module_1.PortfolioModule,
            payment_module_1.PaymentModule,
            admin_module_1.AdminModule,
            bog_module_1.BogModule,
            notification_module_1.NotificationModule,
            bank_accounts_module_1.BankAccountsModule,
            trading_module_1.TradingModule,
            users_module_1.UsersModule,
            user_activity_module_1.UserActivityModule,
            settlement_module_1.SettlementModule,
        ],
        controllers: [app_controller_1.AppController, health_controller_1.HealthController],
        providers: [app_service_1.AppService],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map