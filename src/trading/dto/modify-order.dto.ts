import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, Min } from 'class-validator';

export class ModifyOrderDto {
  @ApiPropertyOptional({ description: 'New quantity', example: 1500, minimum: 0.01 })
  @IsOptional()
  @IsNumber()
  @Min(0.01)
  quantity?: number;

  @ApiPropertyOptional({ description: 'New limit price in GHS', example: 9975, minimum: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;

  @ApiPropertyOptional({ description: 'New stop price in GHS', example: 9850, minimum: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  stopPrice?: number;
}
