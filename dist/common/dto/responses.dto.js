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
exports.FileDownloadResponseDto = exports.PaginatedResponseDto = exports.SuccessResponseDto = exports.ServerErrorDto = exports.RateLimitErrorDto = exports.ConflictErrorDto = exports.NotFoundErrorDto = exports.ForbiddenErrorDto = exports.UnauthorizedErrorDto = exports.ValidationErrorDto = exports.ErrorResponseDto = void 0;
const swagger_1 = require("@nestjs/swagger");
class ErrorResponseDto {
    statusCode;
    message;
    error;
    details;
    timestamp;
    path;
}
exports.ErrorResponseDto = ErrorResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Error status code',
        example: 400,
    }),
    __metadata("design:type", Number)
], ErrorResponseDto.prototype, "statusCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Error message',
        example: 'Bad Request - Invalid input data',
    }),
    __metadata("design:type", String)
], ErrorResponseDto.prototype, "message", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Error type/category',
        example: 'ValidationError',
    }),
    __metadata("design:type", String)
], ErrorResponseDto.prototype, "error", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Detailed error information',
        example: {
            field: 'email',
            message: 'Email is required',
            value: '',
        },
    }),
    __metadata("design:type", Object)
], ErrorResponseDto.prototype, "details", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Timestamp of the error',
        example: '2025-11-26T17:00:00.000Z',
        format: 'date-time',
    }),
    __metadata("design:type", String)
], ErrorResponseDto.prototype, "timestamp", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Request path that caused the error',
        example: '/api/v1/auth/register',
    }),
    __metadata("design:type", String)
], ErrorResponseDto.prototype, "path", void 0);
class ValidationErrorDto extends ErrorResponseDto {
    validationErrors;
}
exports.ValidationErrorDto = ValidationErrorDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Array of validation errors',
        example: [
            {
                field: 'email',
                message: 'Email must be a valid email address',
                value: 'invalid-email',
            },
            {
                field: 'password',
                message: 'Password must be at least 8 characters long',
                value: '123',
            },
        ],
    }),
    __metadata("design:type", Array)
], ValidationErrorDto.prototype, "validationErrors", void 0);
class UnauthorizedErrorDto extends ErrorResponseDto {
    authError;
    suggestedAction;
}
exports.UnauthorizedErrorDto = UnauthorizedErrorDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Authentication error details',
        example: 'JWT token is expired or invalid',
    }),
    __metadata("design:type", String)
], UnauthorizedErrorDto.prototype, "authError", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Suggested action for the user',
        example: 'Please log in again to continue',
    }),
    __metadata("design:type", String)
], UnauthorizedErrorDto.prototype, "suggestedAction", void 0);
class ForbiddenErrorDto extends ErrorResponseDto {
    permissionError;
    requiredPermissions;
}
exports.ForbiddenErrorDto = ForbiddenErrorDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Authorization error details',
        example: 'User does not have required permissions',
    }),
    __metadata("design:type", String)
], ForbiddenErrorDto.prototype, "permissionError", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Required permissions',
        example: ['ADMIN', 'SUPER_ADMIN'],
    }),
    __metadata("design:type", Array)
], ForbiddenErrorDto.prototype, "requiredPermissions", void 0);
class NotFoundErrorDto extends ErrorResponseDto {
    resource;
    resourceId;
}
exports.NotFoundErrorDto = NotFoundErrorDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Resource that was not found',
        example: 'Auction with ID 123e4567-e89b-12d3-a456-426614174000',
    }),
    __metadata("design:type", String)
], NotFoundErrorDto.prototype, "resource", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Resource ID that was not found',
        example: '123e4567-e89b-12d3-a456-426614174000',
    }),
    __metadata("design:type", String)
], NotFoundErrorDto.prototype, "resourceId", void 0);
class ConflictErrorDto extends ErrorResponseDto {
    conflict;
    conflictingResource;
}
exports.ConflictErrorDto = ConflictErrorDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Conflict details',
        example: 'Email address already exists',
    }),
    __metadata("design:type", String)
], ConflictErrorDto.prototype, "conflict", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Conflicting resource',
        example: 'user@example.com',
    }),
    __metadata("design:type", String)
], ConflictErrorDto.prototype, "conflictingResource", void 0);
class RateLimitErrorDto extends ErrorResponseDto {
    rateLimitError;
    resetTime;
    retryAfter;
}
exports.RateLimitErrorDto = RateLimitErrorDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Rate limit exceeded details',
        example: 'Too many requests from this IP',
    }),
    __metadata("design:type", String)
], RateLimitErrorDto.prototype, "rateLimitError", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Time when the rate limit resets',
        example: '2025-11-26T17:01:00.000Z',
        format: 'date-time',
    }),
    __metadata("design:type", String)
], RateLimitErrorDto.prototype, "resetTime", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Remaining time until reset (seconds)',
        example: 45,
    }),
    __metadata("design:type", Number)
], RateLimitErrorDto.prototype, "retryAfter", void 0);
class ServerErrorDto extends ErrorResponseDto {
    serverError;
    correlationId;
    debugInfo;
}
exports.ServerErrorDto = ServerErrorDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Internal server error details',
        example: 'An unexpected error occurred while processing your request',
    }),
    __metadata("design:type", String)
], ServerErrorDto.prototype, "serverError", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Unique error correlation ID for debugging',
        example: 'err_abc123def456',
    }),
    __metadata("design:type", String)
], ServerErrorDto.prototype, "correlationId", void 0);
__decorate([
    (0, swagger_1.ApiPropertyOptional)({
        description: 'Additional debug information (only in development)',
        example: 'Database connection timeout',
    }),
    __metadata("design:type", String)
], ServerErrorDto.prototype, "debugInfo", void 0);
class SuccessResponseDto {
    statusCode;
    message;
    data;
    timestamp;
    path;
}
exports.SuccessResponseDto = SuccessResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Success status code',
        example: 200,
    }),
    __metadata("design:type", Number)
], SuccessResponseDto.prototype, "statusCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Success message',
        example: 'Operation completed successfully',
    }),
    __metadata("design:type", String)
], SuccessResponseDto.prototype, "message", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Response data',
        type: 'object',
        additionalProperties: true,
    }),
    __metadata("design:type", Object)
], SuccessResponseDto.prototype, "data", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Timestamp of the response',
        example: '2025-11-26T17:00:00.000Z',
        format: 'date-time',
    }),
    __metadata("design:type", String)
], SuccessResponseDto.prototype, "timestamp", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Request path',
        example: '/api/v1/portfolio',
    }),
    __metadata("design:type", String)
], SuccessResponseDto.prototype, "path", void 0);
class PaginatedResponseDto {
    items;
    total;
    page;
    limit;
    totalPages;
    hasNext;
    hasPrevious;
    timestamp;
}
exports.PaginatedResponseDto = PaginatedResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Array of items',
        type: 'array',
    }),
    __metadata("design:type", Array)
], PaginatedResponseDto.prototype, "items", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Total number of items',
        example: 150,
    }),
    __metadata("design:type", Number)
], PaginatedResponseDto.prototype, "total", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Current page number',
        example: 1,
    }),
    __metadata("design:type", Number)
], PaginatedResponseDto.prototype, "page", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Number of items per page',
        example: 20,
    }),
    __metadata("design:type", Number)
], PaginatedResponseDto.prototype, "limit", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Total number of pages',
        example: 8,
    }),
    __metadata("design:type", Number)
], PaginatedResponseDto.prototype, "totalPages", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Has next page',
        example: true,
    }),
    __metadata("design:type", Boolean)
], PaginatedResponseDto.prototype, "hasNext", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Has previous page',
        example: false,
    }),
    __metadata("design:type", Boolean)
], PaginatedResponseDto.prototype, "hasPrevious", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Timestamp of the response',
        example: '2025-11-26T17:00:00.000Z',
        format: 'date-time',
    }),
    __metadata("design:type", String)
], PaginatedResponseDto.prototype, "timestamp", void 0);
class FileDownloadResponseDto {
    downloadUrl;
    fileName;
    fileSize;
    mimeType;
    expiresAt;
    downloadToken;
}
exports.FileDownloadResponseDto = FileDownloadResponseDto;
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'File download URL',
        example: 'https://api.constanttreasury.com/downloads/portfolio-statement-123.pdf',
    }),
    __metadata("design:type", String)
], FileDownloadResponseDto.prototype, "downloadUrl", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'File name',
        example: 'portfolio-statement-2025-11-26.pdf',
    }),
    __metadata("design:type", String)
], FileDownloadResponseDto.prototype, "fileName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'File size in bytes',
        example: 245760,
    }),
    __metadata("design:type", Number)
], FileDownloadResponseDto.prototype, "fileSize", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'File MIME type',
        example: 'application/pdf',
    }),
    __metadata("design:type", String)
], FileDownloadResponseDto.prototype, "mimeType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'File expiration time',
        example: '2025-11-26T18:00:00.000Z',
        format: 'date-time',
    }),
    __metadata("design:type", String)
], FileDownloadResponseDto.prototype, "expiresAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        description: 'Download token for authentication',
        example: 'dl_abc123def456',
    }),
    __metadata("design:type", String)
], FileDownloadResponseDto.prototype, "downloadToken", void 0);
//# sourceMappingURL=responses.dto.js.map