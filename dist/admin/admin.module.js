"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminModule = void 0;
const common_1 = require("@nestjs/common");
const admin_controller_1 = require("./admin.controller");
const admin_service_1 = require("./admin.service");
const prisma_module_1 = require("../prisma/prisma.module");
const config_1 = require("@nestjs/config");
const analytics_controller_1 = require("./analytics.controller");
const reports_controller_1 = require("./reports.controller");
const admin_kyc_controller_1 = require("./admin-kyc.controller");
const trading_controller_1 = require("./trading.controller");
const user_activity_controller_1 = require("./user-activity.controller");
const reports_service_1 = require("./reports.service");
const csd_file_service_1 = require("./csd-file.service");
const sftp_service_1 = require("./sftp.service");
const admin_kyc_service_1 = require("./admin-kyc.service");
const trading_stats_service_1 = require("./trading-stats.service");
const notification_module_1 = require("../notification/notification.module");
const auth_module_1 = require("../auth/auth.module");
const user_activity_module_1 = require("../user-activity/user-activity.module");
const bog_module_1 = require("../bog/bog.module");
let AdminModule = class AdminModule {
};
exports.AdminModule = AdminModule;
exports.AdminModule = AdminModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule, config_1.ConfigModule, notification_module_1.NotificationModule, auth_module_1.AuthModule, user_activity_module_1.UserActivityModule, (0, common_1.forwardRef)(() => bog_module_1.BogModule)],
        controllers: [admin_controller_1.AdminController, analytics_controller_1.AdminAnalyticsController, reports_controller_1.AdminReportsController, admin_kyc_controller_1.AdminKycController, trading_controller_1.AdminTradingController, trading_controller_1.AdminTradingTestController, user_activity_controller_1.UserActivityController],
        providers: [admin_service_1.AdminService, reports_service_1.ReportsService, csd_file_service_1.CsdFileService, sftp_service_1.SftpService, admin_kyc_service_1.AdminKycService, trading_stats_service_1.TradingStatsService],
        exports: [admin_service_1.AdminService, csd_file_service_1.CsdFileService, sftp_service_1.SftpService, admin_kyc_service_1.AdminKycService, trading_stats_service_1.TradingStatsService],
    })
], AdminModule);
//# sourceMappingURL=admin.module.js.map