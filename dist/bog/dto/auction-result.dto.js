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
exports.AuctionResultDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
class PdAllocationItem {
    pdCode;
    omnibusReference;
    allocatedAmount;
    clearingYield;
    allocationDetails;
}
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Primary Dealer code', example: 'PD-GCB-001' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PdAllocationItem.prototype, "pdCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Omnibus submission reference', example: 'OMN-2025-001234' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PdAllocationItem.prototype, "omnibusReference", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Allocated amount in GHS', example: 25000000 }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], PdAllocationItem.prototype, "allocatedAmount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Clearing yield percentage', example: 28.75 }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], PdAllocationItem.prototype, "clearingYield", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Additional allocation details', example: 'Full allocation at clearing yield' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PdAllocationItem.prototype, "allocationDetails", void 0);
class BidResultItem {
    investorId;
    bidId;
    requestedAmount;
    allocatedAmount;
    allocatedYield;
    status;
}
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Investor identifier (Ghana Card or TIN)', example: 'GHA-123456789-0' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], BidResultItem.prototype, "investorId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Original bid ID', example: 'BID-2025-001234' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], BidResultItem.prototype, "bidId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Originally requested amount in GHS', example: 50000 }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], BidResultItem.prototype, "requestedAmount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Actually allocated amount in GHS', example: 50000 }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], BidResultItem.prototype, "allocatedAmount", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Allocated yield percentage', example: 28.75 }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], BidResultItem.prototype, "allocatedYield", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Bid result status', example: 'ALLOCATED', enum: ['ALLOCATED', 'REJECTED', 'PARTIAL'] }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], BidResultItem.prototype, "status", void 0);
class AuctionResultDto {
    auctionId;
    resultTime;
    totalOffered;
    totalAllocated;
    cutoffYield;
    weightedAvgYield;
    pdAllocations;
    bidResults;
    bogRequestId;
}
exports.AuctionResultDto = AuctionResultDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Auction ID', example: '123e4567-e89b-12d3-a456-426614174000' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AuctionResultDto.prototype, "auctionId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Time results were published', example: '2025-11-26T15:00:00.000Z', format: 'date-time' }),
    (0, class_validator_1.IsDate)(),
    (0, class_transformer_1.Type)(() => Date),
    __metadata("design:type", Date)
], AuctionResultDto.prototype, "resultTime", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Total amount offered in GHS', example: 500000000 }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], AuctionResultDto.prototype, "totalOffered", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Total amount allocated in GHS', example: 450000000 }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], AuctionResultDto.prototype, "totalAllocated", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Cutoff yield percentage', example: 29.00 }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], AuctionResultDto.prototype, "cutoffYield", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Weighted average yield percentage', example: 28.75 }),
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], AuctionResultDto.prototype, "weightedAvgYield", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Primary Dealer allocations', type: [PdAllocationItem] }),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => PdAllocationItem),
    __metadata("design:type", Array)
], AuctionResultDto.prototype, "pdAllocations", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Individual bid results', type: [BidResultItem] }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => BidResultItem),
    __metadata("design:type", Array)
], AuctionResultDto.prototype, "bidResults", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'BoG request tracking ID', example: 'BOG-REQ-2025-001234' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AuctionResultDto.prototype, "bogRequestId", void 0);
//# sourceMappingURL=auction-result.dto.js.map