import { IsNumber, IsOptional, Min } from 'class-validator';

export class ModifyOrderDto {
  @IsOptional()
  @IsNumber()
  @Min(0.01)
  quantity?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  price?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  stopPrice?: number;
}
