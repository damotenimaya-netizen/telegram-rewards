import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SettingKey } from '@prisma/client';

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  async getSetting(key: SettingKey) {
    const setting = await this.prisma.setting.findUnique({ where: { key } });
    if (!setting) {
      throw new NotFoundException(`Setting not found: ${key}`);
    }
    return setting;
  }

  async getSettingValue(key: SettingKey) {
    const setting = await this.getSetting(key);
    return setting.value;
  }

  async getSettingValueOrDefault(key: SettingKey, defaultValue: string) {
    const setting = await this.prisma.setting.findUnique({ where: { key } });
    return setting?.value ?? defaultValue;
  }

  async listSettings() {
    return this.prisma.setting.findMany({ orderBy: { key: 'asc' } });
  }

  async upsertSetting(key: SettingKey, value: string, description?: string) {
    return this.prisma.setting.upsert({
      where: { key },
      update: { value, description },
      create: { key, value, description },
    });
  }
}
