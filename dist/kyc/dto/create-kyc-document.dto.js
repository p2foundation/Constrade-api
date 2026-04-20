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
exports.CreateKycDocumentDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
class CreateKycDocumentDto {
    documentType;
    documentUrl;
}
exports.CreateKycDocumentDto = CreateKycDocumentDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'Type of KYC document', example: 'GHANA_CARD', enum: ['GHANA_CARD', 'PASSPORT', 'TIN_CERTIFICATE', 'UTILITY_BILL', 'BANK_STATEMENT', 'SELFIE'] }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateKycDocumentDto.prototype, "documentType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: 'URL of the uploaded document', example: 'https://storage.example.com/kyc/docs/ghana-card-front-abc123.jpg' }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateKycDocumentDto.prototype, "documentUrl", void 0);
//# sourceMappingURL=create-kyc-document.dto.js.map