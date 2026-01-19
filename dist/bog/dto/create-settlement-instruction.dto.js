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
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SettlementInstructionItem.prototype, "allotmentId", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SettlementInstructionItem.prototype, "investorId", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SettlementInstructionItem.prototype, "csdAccountNumber", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SettlementInstructionItem.prototype, "securityCode", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], SettlementInstructionItem.prototype, "amount", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], SettlementInstructionItem.prototype, "cashAmount", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], SettlementInstructionItem.prototype, "settlementBankAccount", void 0);
__decorate([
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
    (0, class_validator_1.IsDate)(),
    (0, class_transformer_1.Type)(() => Date),
    __metadata("design:type", Date)
], CreateSettlementInstructionDto.prototype, "settlementDate", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSettlementInstructionDto.prototype, "csdBatchId", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => SettlementInstructionItem),
    __metadata("design:type", Array)
], CreateSettlementInstructionDto.prototype, "instructions", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSettlementInstructionDto.prototype, "pdCode", void 0);
//# sourceMappingURL=create-settlement-instruction.dto.js.map