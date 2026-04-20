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
exports.CreateSettlementInstructionDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
class SettlementInstructionItem {
    allotmentId;
    investorId;
    csdAccountNumber;
    securityCode;
    amount;
    cashAmount;
    settlementBankAccount;
    reference;
}
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Allotment ID from auction results', example: 'ALT-2025-001234' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SettlementInstructionItem.prototype, "allotmentId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Investor identifier', example: 'GHA-123456789-0' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SettlementInstructionItem.prototype, "investorId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'CSD account number', example: 'CSD-2025-001234' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SettlementInstructionItem.prototype, "csdAccountNumber", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Security code', example: 'TB091-2025-11' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SettlementInstructionItem.prototype, "securityCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Face value amount in GHS', example: 50000 }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], SettlementInstructionItem.prototype, "amount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Cash settlement amount in GHS', example: 48625.50 }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], SettlementInstructionItem.prototype, "cashAmount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Settlement bank account number', example: '1234567890' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SettlementInstructionItem.prototype, "settlementBankAccount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Unique settlement reference', example: 'STL-2025-001234' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SettlementInstructionItem.prototype, "reference", void 0);
class CreateSettlementInstructionDto {
    settlementDate;
    csdBatchId;
    instructions;
    pdCode;
}
exports.CreateSettlementInstructionDto = CreateSettlementInstructionDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Settlement date', example: '2025-11-28T00:00:00.000Z', format: 'date-time' }),
    (0, class_validator_1.IsDate)(),
    (0, class_transformer_1.Type)(() => Date),
    __metadata("design:type", Date)
], CreateSettlementInstructionDto.prototype, "settlementDate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'CSD batch identifier', example: 'CSD-BATCH-2025-001' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSettlementInstructionDto.prototype, "csdBatchId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'List of settlement instructions', type: [SettlementInstructionItem] }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => SettlementInstructionItem),
    __metadata("design:type", Array)
], CreateSettlementInstructionDto.prototype, "instructions", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Primary Dealer code', example: 'PD-GCB-001' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSettlementInstructionDto.prototype, "pdCode", void 0);
//# sourceMappingURL=create-settlement-instruction.dto.js.map