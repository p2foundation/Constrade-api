import { IsString, IsEnum, IsDate, IsNumber, IsOptional, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';
import { SecurityType } from '@prisma/client';

export class CreateSecurityDto {
  @IsString()
  name: string;

  @IsString()
  code: string;

  @IsEnum(SecurityType)
  type: SecurityType;

  @IsDate()
  @Type(() => Date)
  issueDate: Date;

  @IsDate()
  @Type(() => Date)
  maturityDate: Date;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  couponRate?: number; // Only for bonds

  @IsNumber()
  @Min(1)
  faceValue: number;

  @IsNumber()
  @Min(100)
  minDenomination: number;

  @IsOptional()
  @IsString()
  description?: string;
}
