import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ErrorResponseDto {
  @ApiProperty({
    description: 'Error status code',
    example: 400,
  })
  statusCode: number;

  @ApiProperty({
    description: 'Error message',
    example: 'Bad Request - Invalid input data',
  })
  message: string;

  @ApiProperty({
    description: 'Error type/category',
    example: 'ValidationError',
  })
  error: string;

  @ApiPropertyOptional({
    description: 'Detailed error information',
    example: {
      field: 'email',
      message: 'Email is required',
      value: '',
    },
  })
  details?: any;

  @ApiProperty({
    description: 'Timestamp of the error',
    example: '2025-11-26T17:00:00.000Z',
    format: 'date-time',
  })
  timestamp: string;

  @ApiProperty({
    description: 'Request path that caused the error',
    example: '/api/v1/auth/register',
  })
  path: string;
}

export class ValidationErrorDto extends ErrorResponseDto {
  @ApiProperty({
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
  })
  validationErrors: Array<{
    field: string;
    message: string;
    value: any;
  }>;
}

export class UnauthorizedErrorDto extends ErrorResponseDto {
  @ApiProperty({
    description: 'Authentication error details',
    example: 'JWT token is expired or invalid',
  })
  authError: string;

  @ApiPropertyOptional({
    description: 'Suggested action for the user',
    example: 'Please log in again to continue',
  })
  suggestedAction?: string;
}

export class ForbiddenErrorDto extends ErrorResponseDto {
  @ApiProperty({
    description: 'Authorization error details',
    example: 'User does not have required permissions',
  })
  permissionError: string;

  @ApiPropertyOptional({
    description: 'Required permissions',
    example: ['ADMIN', 'SUPER_ADMIN'],
  })
  requiredPermissions?: string[];
}

export class NotFoundErrorDto extends ErrorResponseDto {
  @ApiProperty({
    description: 'Resource that was not found',
    example: 'Auction with ID 123e4567-e89b-12d3-a456-426614174000',
  })
  resource: string;

  @ApiPropertyOptional({
    description: 'Resource ID that was not found',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  resourceId?: string;
}

export class ConflictErrorDto extends ErrorResponseDto {
  @ApiProperty({
    description: 'Conflict details',
    example: 'Email address already exists',
  })
  conflict: string;

  @ApiPropertyOptional({
    description: 'Conflicting resource',
    example: 'user@example.com',
  })
  conflictingResource?: string;
}

export class RateLimitErrorDto extends ErrorResponseDto {
  @ApiProperty({
    description: 'Rate limit exceeded details',
    example: 'Too many requests from this IP',
  })
  rateLimitError: string;

  @ApiProperty({
    description: 'Time when the rate limit resets',
    example: '2025-11-26T17:01:00.000Z',
    format: 'date-time',
  })
  resetTime: string;

  @ApiProperty({
    description: 'Remaining time until reset (seconds)',
    example: 45,
  })
  retryAfter: number;
}

export class ServerErrorDto extends ErrorResponseDto {
  @ApiProperty({
    description: 'Internal server error details',
    example: 'An unexpected error occurred while processing your request',
  })
  serverError: string;

  @ApiProperty({
    description: 'Unique error correlation ID for debugging',
    example: 'err_abc123def456',
  })
  correlationId: string;

  @ApiPropertyOptional({
    description: 'Additional debug information (only in development)',
    example: 'Database connection timeout',
  })
  debugInfo?: string;
}

export class SuccessResponseDto<T = any> {
  @ApiProperty({
    description: 'Success status code',
    example: 200,
  })
  statusCode: number;

  @ApiProperty({
    description: 'Success message',
    example: 'Operation completed successfully',
  })
  message: string;

  @ApiProperty({
    description: 'Response data',
    type: 'object',
    additionalProperties: true,
  })
  data: T;

  @ApiProperty({
    description: 'Timestamp of the response',
    example: '2025-11-26T17:00:00.000Z',
    format: 'date-time',
  })
  timestamp: string;

  @ApiProperty({
    description: 'Request path',
    example: '/api/v1/portfolio',
  })
  path: string;
}

export class PaginatedResponseDto<T = any> {
  @ApiProperty({
    description: 'Array of items',
    type: 'array',
  })
  items: T[];

  @ApiProperty({
    description: 'Total number of items',
    example: 150,
  })
  total: number;

  @ApiProperty({
    description: 'Current page number',
    example: 1,
  })
  page: number;

  @ApiProperty({
    description: 'Number of items per page',
    example: 20,
  })
  limit: number;

  @ApiProperty({
    description: 'Total number of pages',
    example: 8,
  })
  totalPages: number;

  @ApiProperty({
    description: 'Has next page',
    example: true,
  })
  hasNext: boolean;

  @ApiProperty({
    description: 'Has previous page',
    example: false,
  })
  hasPrevious: boolean;

  @ApiProperty({
    description: 'Timestamp of the response',
    example: '2025-11-26T17:00:00.000Z',
    format: 'date-time',
  })
  timestamp: string;
}

export class FileDownloadResponseDto {
  @ApiProperty({
    description: 'File download URL',
    example: 'https://api.constanttreasury.com/downloads/portfolio-statement-123.pdf',
  })
  downloadUrl: string;

  @ApiProperty({
    description: 'File name',
    example: 'portfolio-statement-2025-11-26.pdf',
  })
  fileName: string;

  @ApiProperty({
    description: 'File size in bytes',
    example: 245760,
  })
  fileSize: number;

  @ApiProperty({
    description: 'File MIME type',
    example: 'application/pdf',
  })
  mimeType: string;

  @ApiProperty({
    description: 'File expiration time',
    example: '2025-11-26T18:00:00.000Z',
    format: 'date-time',
  })
  expiresAt: string;

  @ApiProperty({
    description: 'Download token for authentication',
    example: 'dl_abc123def456',
  })
  downloadToken: string;
}
