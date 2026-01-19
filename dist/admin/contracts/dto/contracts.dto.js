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
exports.BatchContractDto = exports.ComplianceReportDto = exports.TransactionReportDto = exports.GenerateContractDto = exports.ReportType = exports.ContractType = void 0;
const class_validator_1 = require("class-validator");
var ContractType;
(function (ContractType) {
    ContractType["BID_CONFIRMATION"] = "BID_CONFIRMATION";
    ContractType["TRADE_CONFIRMATION"] = "TRADE_CONFIRMATION";
    ContractType["ALLOCATION_NOTICE"] = "ALLOCATION_NOTICE";
    ContractType["SETTLEMENT_AGREEMENT"] = "SETTLEMENT_AGREEMENT";
    ContractType["ACCOUNT_STATEMENT"] = "ACCOUNT_STATEMENT";
})(ContractType || (exports.ContractType = ContractType = {}));
var ReportType;
(function (ReportType) {
    ReportType["TRANSACTION_HISTORY"] = "TRANSACTION_HISTORY";
    ReportType["COMPLIANCE_REPORT"] = "COMPLIANCE_REPORT";
    ReportType["USER_ACTIVITY"] = "USER_ACTIVITY";
    ReportType["AUCTION_SUMMARY"] = "AUCTION_SUMMARY";
    ReportType["FINANCIAL_STATEMENT"] = "FINANCIAL_STATEMENT";
})(ReportType || (exports.ReportType = ReportType = {}));
class GenerateContractDto {
    transactionId;
    contractType;
    templateId;
    customFields;
}
exports.GenerateContractDto = GenerateContractDto;
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GenerateContractDto.prototype, "transactionId", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(ContractType),
    __metadata("design:type", String)
], GenerateContractDto.prototype, "contractType", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], GenerateContractDto.prototype, "templateId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Object)
], GenerateContractDto.prototype, "customFields", void 0);
class TransactionReportDto {
    startDate;
    endDate;
    userIds;
    transactionTypes;
    reportType;
    format;
}
exports.TransactionReportDto = TransactionReportDto;
__decorate([
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], TransactionReportDto.prototype, "startDate", void 0);
__decorate([
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], TransactionReportDto.prototype, "endDate", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], TransactionReportDto.prototype, "userIds", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], TransactionReportDto.prototype, "transactionTypes", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(ReportType),
    __metadata("design:type", String)
], TransactionReportDto.prototype, "reportType", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], TransactionReportDto.prototype, "format", void 0);
class ComplianceReportDto {
    startDate;
    endDate;
    userId;
    riskLevels;
    complianceFlags;
}
exports.ComplianceReportDto = ComplianceReportDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], ComplianceReportDto.prototype, "startDate", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsDateString)(),
    __metadata("design:type", String)
], ComplianceReportDto.prototype, "endDate", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ComplianceReportDto.prototype, "userId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], ComplianceReportDto.prototype, "riskLevels", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], ComplianceReportDto.prototype, "complianceFlags", void 0);
class BatchContractDto {
    transactionIds;
    contractType;
    templateId;
}
exports.BatchContractDto = BatchContractDto;
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], BatchContractDto.prototype, "transactionIds", void 0);
__decorate([
    (0, class_validator_1.IsEnum)(ContractType),
    __metadata("design:type", String)
], BatchContractDto.prototype, "contractType", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], BatchContractDto.prototype, "templateId", void 0);
//# sourceMappingURL=contracts.dto.js.map