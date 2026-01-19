"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TradingModule = void 0;
const common_1 = require("@nestjs/common");
const trading_service_1 = require("./trading.service");
const matching_engine_service_1 = require("./matching-engine.service");
const position_service_1 = require("./position.service");
const market_data_service_1 = require("./market-data.service");
const trading_controller_1 = require("./trading.controller");
const market_data_controller_1 = require("./market-data.controller");
const prisma_module_1 = require("../prisma/prisma.module");
const contracts_module_1 = require("../admin/contracts/contracts.module");
let TradingModule = class TradingModule {
};
exports.TradingModule = TradingModule;
exports.TradingModule = TradingModule = __decorate([
    (0, common_1.Module)({
        imports: [prisma_module_1.PrismaModule, contracts_module_1.ContractsModule],
        controllers: [trading_controller_1.TradingController, market_data_controller_1.MarketDataController],
        providers: [
            trading_service_1.TradingService,
            matching_engine_service_1.MatchingEngineService,
            position_service_1.PositionService,
            market_data_service_1.MarketDataService,
        ],
        exports: [trading_service_1.TradingService, position_service_1.PositionService, market_data_service_1.MarketDataService],
    })
], TradingModule);
//# sourceMappingURL=trading.module.js.map