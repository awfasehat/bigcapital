// Berkaos: add a user directly from Preferences > Users (no invite email needed).
import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { BerkaosAddUserService } from './BerkaosAddUser.service';
import { BerkaosAddUserDto } from './dtos/BerkaosAddUser.dto';

@Controller('berkaos/users')
@ApiTags('Users')
export class BerkaosAddUserController {
  constructor(private readonly addUserService: BerkaosAddUserService) {}

  @Post()
  @ApiOperation({ summary: 'Berkaos: add a user directly (Admin only).' })
  async addUser(@Body() dto: BerkaosAddUserDto) {
    const result = await this.addUserService.addUser(dto);
    return { ...result, message: 'Pengguna berhasil ditambahkan.' };
  }
}
