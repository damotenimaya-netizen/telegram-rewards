import { Controller, Post, Body, Get, UseGuards, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthService } from '../auth/auth.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminService } from './admin.service';
import { AuditService } from '../audit/audit.service';
import { AdminLoginDto } from './dto/admin-login.dto';

@ApiTags('admin')
@Controller('admin')
export class AdminController {
  constructor(
    private readonly adminService: AdminService,
    private readonly authService: AuthService,
    private readonly auditService: AuditService,
  ) {}

  @Post('login')
  async login(@Body() dto: AdminLoginDto, @Req() req: any) {
    const admin = await this.adminService.validateAdmin(dto.username, dto.password);
    const token = this.authService.login({ id: admin.id, username: admin.username });
    await this.auditService.logAdminAction({
      adminUserId: admin.id,
      action: 'Admin login',
      targetType: 'AdminUser',
      targetId: admin.id,
      metadata: { username: admin.username, ip: req.ip },
    });
    return token;
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('stats')
  async getStats() {
    return this.adminService.getDashboardStats();
  }
}
