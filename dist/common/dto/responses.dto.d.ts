export declare class ErrorResponseDto {
    statusCode: number;
    message: string;
    error: string;
    details?: any;
    timestamp: string;
    path: string;
}
export declare class ValidationErrorDto extends ErrorResponseDto {
    validationErrors: Array<{
        field: string;
        message: string;
        value: any;
    }>;
}
export declare class UnauthorizedErrorDto extends ErrorResponseDto {
    authError: string;
    suggestedAction?: string;
}
export declare class ForbiddenErrorDto extends ErrorResponseDto {
    permissionError: string;
    requiredPermissions?: string[];
}
export declare class NotFoundErrorDto extends ErrorResponseDto {
    resource: string;
    resourceId?: string;
}
export declare class ConflictErrorDto extends ErrorResponseDto {
    conflict: string;
    conflictingResource?: string;
}
export declare class RateLimitErrorDto extends ErrorResponseDto {
    rateLimitError: string;
    resetTime: string;
    retryAfter: number;
}
export declare class ServerErrorDto extends ErrorResponseDto {
    serverError: string;
    correlationId: string;
    debugInfo?: string;
}
export declare class SuccessResponseDto<T = any> {
    statusCode: number;
    message: string;
    data: T;
    timestamp: string;
    path: string;
}
export declare class PaginatedResponseDto<T = any> {
    items: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrevious: boolean;
    timestamp: string;
}
export declare class FileDownloadResponseDto {
    downloadUrl: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
    expiresAt: string;
    downloadToken: string;
}
