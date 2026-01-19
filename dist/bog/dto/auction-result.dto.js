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
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PdAllocationItem.prototype, "pdCode", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], PdAllocationItem.prototype, "omnibusReference", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], PdAllocationItem.prototype, "allocatedAmount", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], PdAllocationItem.prototype, "clearingYield", void 0);
__decorate([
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
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], BidResultItem.prototype, "investorId", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], BidResultItem.prototype, "bidId", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], BidResultItem.prototype, "requestedAmount", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], BidResultItem.prototype, "allocatedAmount", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], BidResultItem.prototype, "allocatedYield", void 0);
__decorate([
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
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AuctionResultDto.prototype, "auctionId", void 0);
__decorate([
    (0, class_validator_1.IsDate)(),
    (0, class_transformer_1.Type)(() => Date),
    __metadata("design:type", Date)
], AuctionResultDto.prototype, "resultTime", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], AuctionResultDto.prototype, "totalOffered", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], AuctionResultDto.prototype, "totalAllocated", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], AuctionResultDto.prototype, "cutoffYield", void 0);
__decorate([
    (0, class_validator_1.IsNumber)(),
    __metadata("design:type", Number)
], AuctionResultDto.prototype, "weightedAvgYield", void 0);
__decorate([
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => PdAllocationItem),
    __metadata("design:type", Array)
], AuctionResultDto.prototype, "pdAllocations", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ValidateNested)({ each: true }),
    (0, class_transformer_1.Type)(() => BidResultItem),
    __metadata("design:type", Array)
], AuctionResultDto.prototype, "bidResults", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], AuctionResultDto.prototype, "bogRequestId", void 0);
//# sourceMappingURL=auction-result.dto.js.map