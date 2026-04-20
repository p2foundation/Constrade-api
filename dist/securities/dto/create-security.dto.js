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
exports.CreateSecurityDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
const client_1 = require("@prisma/client");
class CreateSecurityDto {
    name;
    code;
    sector;
    prospectusUrl;
    type;
    issueDate;
    maturityDate;
    couponRate;
    faceValue;
    minDenomination;
    description;
}
exports.CreateSecurityDto = CreateSecurityDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Security name', example: '91-Day Treasury Bill - Nov 2025' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSecurityDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Security code/ticker', example: 'TB091-2025-11' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSecurityDto.prototype, "code", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Sector',
        example: 'Government',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSecurityDto.prototype, "sector", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Prospectus URL',
        example: 'https://example.com/prospectus.pdf',
    }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsUrl)(),
    __metadata("design:type", String)
], CreateSecurityDto.prototype, "prospectusUrl", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Security type', example: 'TREASURY_BILL', enum: ['TREASURY_BILL', 'TREASURY_NOTE', 'TREASURY_BOND', 'FIXED_RATE_BOND', 'FLOATING_RATE_NOTE'] }),
    (0, class_validator_1.IsEnum)(client_1.SecurityType),
    __metadata("design:type", String)
], CreateSecurityDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Issue date', example: '2025-11-28T00:00:00.000Z', format: 'date-time' }),
    (0, class_validator_1.IsDate)(),
    (0, class_transformer_1.Type)(() => Date),
    __metadata("design:type", Date)
], CreateSecurityDto.prototype, "issueDate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Maturity date', example: '2026-02-26T00:00:00.000Z', format: 'date-time' }),
    (0, class_validator_1.IsDate)(),
    (0, class_transformer_1.Type)(() => Date),
    __metadata("design:type", Date)
], CreateSecurityDto.prototype, "maturityDate", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Coupon rate percentage (for bonds only)', example: 19.75, minimum: 0, maximum: 100 }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(0),
    (0, class_validator_1.Max)(100),
    __metadata("design:type", Number)
], CreateSecurityDto.prototype, "couponRate", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Face value per unit in GHS', example: 1, minimum: 1 }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], CreateSecurityDto.prototype, "faceValue", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Minimum denomination in GHS', example: 100, minimum: 100 }),
    (0, class_validator_1.IsNumber)(),
    (0, class_validator_1.Min)(100),
    __metadata("design:type", Number)
], CreateSecurityDto.prototype, "minDenomination", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({ description: 'Security description', example: 'Government of Ghana 91-Day Treasury Bill issued November 2025' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateSecurityDto.prototype, "description", void 0);
//# sourceMappingURL=create-security.dto.js.map