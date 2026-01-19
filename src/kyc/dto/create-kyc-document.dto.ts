import { IsString, IsOptional } from 'class-validator';

export class CreateKycDocumentDto {
  @IsString()
  documentType: string;

  @IsString()
  documentUrl: string;
}
