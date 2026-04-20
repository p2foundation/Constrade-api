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
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlaceOrderDto = exports.TimeInForce = exports.OrderType = exports.OrderSide = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
var OrderSide;
(function (OrderSide) {
    OrderSide["BUY"] = "BUY";
    OrderSide["SELL"] = "SELL";
})(OrderSide || (exports.OrderSide = OrderSide = {}));
var OrderType;
(function (OrderType) {
    OrderType["MARKET"] = "MARKET";
    OrderType["LIMIT"] = "LIMIT";
    OrderType["STOP_LOSS"] = "STOP_LOSS";
    OrderType["STOP_LIMIT"] = "STOP_LIMIT";
})(OrderType || (exports.OrderType = OrderType = {}));
var TimeInForce;
(function (TimeInForce) {
    TimeInForce["GTC"] = "GTC";
    TimeInForce["DAY"] = "DAY";
    TimeInForce["IOC"] = "IOC";
    TimeInForce["FOK"] = "FOK";
})(TimeInForce || (exports.TimeInForce = TimeInForce = {}));
class PlaceOrderDto {
    securityId;
    side;
    type;
    quantity;
    price;
    stopPrice;
    timeInForce = TimeInForce.GTC;
    clientReference;
    notes;
}
exports.PlaceOrderDto = PlaceOrderDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Security ID to trade', example: '123e4567-e89b-12d3-a456-426614174000' }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PlaceOrderDto.prototype, "securityId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Order side', example: 'BUY', enum: OrderSide }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsEnum)(OrderSide),
    __metadata("design:type", String)
], PlaceOrderDto.prototype, "side", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Order type', example: 'LIMIT', enum: OrderType }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsEnum)(OrderType),
    __metadata("design:type", String)
], PlaceOrderDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Quantity to trade', example: 1000, minimum: 0.01 }),
    (0, class_validator_1.IsNotEmpty)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0.01),
    __metadata("design:type", Number)
], PlaceOrderDto.prototype, "quantity", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Limit price in GHS (required for LIMIT orders)', example: 9950, minimum: 0 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], PlaceOrderDto.prototype, "price", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Stop price in GHS (required for STOP orders)', example: 9900, minimum: 0 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], PlaceOrderDto.prototype, "stopPrice", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Time in force', example: 'GTC', enum: TimeInForce, default: 'GTC' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(TimeInForce),
    __metadata("design:type", String)
], PlaceOrderDto.prototype, "timeInForce", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Client reference for tracking', example: 'MY-ORDER-001' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PlaceOrderDto.prototype, "clientReference", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Order notes', example: 'Secondary market purchase for portfolio diversification' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PlaceOrderDto.prototype, "notes", void 0);
//# sourceMappingURL=place-order.dto.js.map