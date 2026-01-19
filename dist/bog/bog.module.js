"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BogModule = void 0;
const common_1 = require("@nestjs/common");
const bog_service_1 = require("./bog.service");
const bog_controller_1 = require("./bog.controller");
const bog_api_service_1 = require("./bog-api.service");
const bog_compliance_service_1 = require("./bog-compliance.service");
const prisma_module_1 = require("../prisma/prisma.module");
const config_1 = require("@nestjs/config");
const notification_module_1 = require("../notification/notification.module");
const common_module_1 = require("../common/common.module");
const contracts_module_1 = require("../admin/contracts/contracts.module");
let BogModule = class BogModule {
};
exports.BogModule = BogModule;
exports.BogModule = BogModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule, config_1.ConfigModule, notification_module_1.NotificationModule, common_module_1.CommonModule, contracts_module_1.ContractsModule],
        controllers: [bog_controller_1.BogController],
        providers: [bog_service_1.BogService, bog_api_service_1.BogApiService, bog_compliance_service_1.BogComplianceService],
        exports: [bog_service_1.BogService, bog_api_service_1.BogApiService, bog_compliance_service_1.BogComplianceService],
    })
], BogModule);
//# sourceMappingURL=bog.module.js.map