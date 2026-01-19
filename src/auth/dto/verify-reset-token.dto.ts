import { IsNotEmpty, IsString } from 'class-validator';

export class VerifyResetTokenDto {
  @IsNotEmpty({ message: 'Reset token is required' })
  @IsString()
  token: string;
}
