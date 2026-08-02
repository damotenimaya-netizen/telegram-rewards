import { Controller, Get, Param, Patch, Body, BadRequestException, UseGuards, Request } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SettingsService } from './settings.service';
import { AuditService } from '../audit/audit.service';
import { SettingKey } from '@prisma/client';

class UpdateSettingDto {
  value!: string;
  description?: string;
}

@ApiTags('settings')
@Controller('settings')
export class SettingsController {
  constructor(
    private readonly settingsService: SettingsService,
    private readonly auditService: AuditService,
  ) {}

  private parseSettingKey(key: string): SettingKey {
    if (!Object.values(SettingKey).includes(key as SettingKey)) {
      throw new BadRequestException('Invalid setting key');
    }
    return key as SettingKey;
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get()
  async listSettings() {
    return this.settingsService.listSettings();
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get(':key')
  async getSetting(@Param('key') key: string) {
    return this.settingsService.getSetting(this.parseSettingKey(key));
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch(':key')
  async updateSetting(@Request() req: any, @Param('key') key: string, @Body() dto: UpdateSettingDto) {
    const parsedKey = this.parseSettingKey(key);
    const existing = await this.settingsService.getSetting(parsedKey);
    const result = await this.settingsService.upsertSetting(parsedKey, dto.value, dto.description);
    await this.auditService.logAdminAction({
      adminUserId: req.user?.userId,
      action: 'Change setting',
      targetType: 'Setting',
      targetId: key,
      metadata: {
        oldValue: existing.value,
        newValue: result.value,
        description: dto.description ?? existing.description,
      },
    });
    return result;
  }
}
