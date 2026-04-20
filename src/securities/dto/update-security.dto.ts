import { PartialType } from '@nestjs/swagger';
import { CreateSecurityDto } from './create-security.dto';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsUrl, IsBoolean } from 'class-validator';

export class UpdateSecurityDto extends PartialType(CreateSecurityDto) {
  @ApiPropertyOptional({
    description: 'Sector',
    example: 'Government',
  })
  @IsOptional()
  @IsString()
  sector?: string;

  @ApiPropertyOptional({
    description: 'Prospectus URL',
    example: 'https://example.com/prospectus.pdf',
  })
  @IsOptional()
  @IsString()
  @IsUrl()
  prospectusUrl?: string;

  @ApiPropertyOptional({
    description: 'Is security active',
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
