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
exports.CreateClientOrderDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const client_1 = require("@prisma/client");
class CreateClientOrderDto {
    auctionId;
    securityCode;
    bidType;
    amount;
    yield;
    csdAccountNumber;
    paymentMethod;
    settlementBankAccount;
    autoEarmarkFunds;
}
exports.CreateClientOrderDto = CreateClientOrderDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Auction ID to place order on', example: '123e4567-e89b-12d3-a456-426614174000' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateClientOrderDto.prototype, "auctionId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Security code', example: 'TB091-2025-11' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateClientOrderDto.prototype, "securityCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Bid type', example: 'COMPETITIVE', enum: ['COMPETITIVE', 'NON_COMPETITIVE'] }),
    (0, class_validator_1.IsEnum)(client_1.BidType),
    __metadata("design:type", String)
], CreateClientOrderDto.prototype, "bidType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Order amount in GHS', example: 50000, minimum: 100 }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(100),
    __metadata("design:type", Number)
], CreateClientOrderDto.prototype, "amount", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Yield percentage (required for COMPETITIVE bids)', example: 28.50, minimum: 0 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    __metadata("design:type", Number)
], CreateClientOrderDto.prototype, "yield", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: "Client's CSD account number", example: 'CSD-2025-001234' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateClientOrderDto.prototype, "csdAccountNumber", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Payment method', example: 'bank_debit', enum: ['bank_debit', 'wallet', 'standing_instruction'] }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateClientOrderDto.prototype, "paymentMethod", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Bank account for settlement', example: '1234567890' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateClientOrderDto.prototype, "settlementBankAccount", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Auto-earmark funds if available in wallet', example: true }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], CreateClientOrderDto.prototype, "autoEarmarkFunds", void 0);
//# sourceMappingURL=create-client-order.dto.js.map