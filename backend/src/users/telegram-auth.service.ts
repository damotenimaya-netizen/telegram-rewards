import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash, createHmac } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { UserService } from './users.service';

interface TelegramUserData {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
  language_code?: string;
  is_premium?: boolean;
}

@Injectable()
export class TelegramAuthService {
  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
    private readonly userService: UserService,
  ) {}

  private parseInitData(initData: string) {
    const params = new URLSearchParams(initData);
    const authDate = Number(params.get('auth_date'));
    const hash = params.get('hash');

    if (!authDate || !hash) {
      throw new BadRequestException('Invalid Telegram init data');
    }

    params.delete('hash');
    const sorted = [...params.entries()].sort(([a], [b]) => a.localeCompare(b));
    const dataCheckString = sorted.map(([key, value]) => `${key}=${value}`).join('\n');

    return { authDate, hash, dataCheckString };
  }

  private verifySignature(initData: string) {
    const botToken = this.configService.get<string>('TELEGRAM_BOT_TOKEN');
    if (!botToken) {
      throw new UnauthorizedException('Telegram bot token is not configured');
    }

    const { authDate, hash, dataCheckString } = this.parseInitData(initData);
    const currentTime = Math.floor(Date.now() / 1000);

    if (currentTime - authDate > 86400) {
      throw new UnauthorizedException('Telegram init data is expired');
    }

    const secret = createHash('sha256').update(botToken).digest();
    const expectedHash = createHmac('sha256', secret).update(dataCheckString).digest('hex');
    if (expectedHash !== hash) {
      throw new UnauthorizedException('Invalid Telegram signature');
    }

    return dataCheckString;
  }

  async authenticate(initData: string) {
    this.verifySignature(initData);

    const params = new URLSearchParams(initData);
    const userJson = params.get('user');
    if (!userJson) {
      throw new BadRequestException('Missing Telegram user payload');
    }

    const telegramUser = JSON.parse(userJson) as TelegramUserData;
    if (!telegramUser.id) {
      throw new BadRequestException('Invalid Telegram user payload');
    }

    const telegramId = `${telegramUser.id}`;

    let user = await this.prisma.user.findUnique({ where: { telegramId: BigInt(telegramId) } });
    if (!user) {
      user = await this.userService.createUser({
        telegramId,
        username: telegramUser.username,
        firstName: telegramUser.first_name || telegramUser.username || 'Telegram User',
        lastName: telegramUser.last_name,
        referredBy: undefined,
      } as any);
    }

    return {
      user: {
        id: user.id,
        telegramId: user.telegramId.toString(),
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        referralCode: user.referralCode,
        createdAt: user.createdAt,
      },
    };
  }
}
