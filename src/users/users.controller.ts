import { Controller, Get, Patch, Delete, Param, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
@UseGuards(RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiOperation({ summary: 'List all users', description: 'Get all users (Admin only)' })
  @Roles('SUPER_ADMIN', 'ADMIN')
  async findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get user by ID', description: 'Get a specific user by ID (Admin only)' })
  @Roles('SUPER_ADMIN', 'ADMIN')
  async findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update user status', description: 'Update a user account status (Admin only)' })
  @Roles('SUPER_ADMIN', 'ADMIN')
  async updateStatus(
    @Param('id') id: string,
    @Body() body: { status: string },
  ) {
    return this.usersService.updateStatus(id, body.status);
  }

  @Patch(':id/role')
  @ApiOperation({ summary: 'Update user role', description: 'Update a user role (Super Admin only)' })
  @Roles('SUPER_ADMIN')
  async updateRole(
    @Param('id') id: string,
    @Body() body: { role: string },
  ) {
    return this.usersService.updateRole(id, body.role);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete user', description: 'Delete a user account (Super Admin only)' })
  @Roles('SUPER_ADMIN')
  async remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }
}
