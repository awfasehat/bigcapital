// Berkaos: body of POST /api/berkaos/users (add a user directly, without an invite email).
import { IsEmail, IsNotEmpty, IsNumber, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { IsValidPassword } from '@/modules/Auth/password.policy';

export class BerkaosAddUserDto {
  @ApiProperty({ example: 'Maulida' })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiProperty({ example: 'Berkaos' })
  @IsString()
  @IsNotEmpty()
  lastName: string;

  @ApiProperty({ example: 'maulida@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ description: 'Minimal 10 karakter' })
  @IsValidPassword()
  password: string;

  @ApiProperty({ example: 2 })
  @IsNumber()
  roleId: number;
}
