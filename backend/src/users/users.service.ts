import { Injectable, BadRequestException } from '@nestjs/common';
import { User } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { WalletService } from '../wallet/wallet.service';
import { SettingsService } from '../settings/settings.service';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UserService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly walletService: WalletService,
    private readonly settingsService: SettingsService,
  ) {}

  async createReferralCode(firstName: string) {
    const prefix = firstName.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `${prefix}${random}`.slice(0, 8);
  }

  async createUser(createUserDto: CreateUserDto) {
    const referralCode = await this.createReferralCode(createUserDto.firstName);
    let referrer: User | null = null;

    if (createUserDto.referredBy) {
      referrer = await this.prisma.user.findUnique({ where: { referralCode: createUserDto.referredBy } });
      if (!referrer) {
        throw new BadRequestException('Invalid referral code');
      }
      if (referrer.telegramId === BigInt(createUserDto.telegramId)) {
        throw new BadRequestException('Self-referral is not allowed');
      }
    }

    const user = await this.prisma.user.create({
      data: {
        telegramId: BigInt(createUserDto.telegramId),
        username: createUserDto.username,
        firstName: createUserDto.firstName,
        lastName: createUserDto.lastName,
        referralCode,
        referredBy: createUserDto.referredBy,
        wallet: {
          create: {
            coins: 0,
            pending: 0,
            withdrawn: 0,
          },
        },
      },
      include: { wallet: true },
    });

    if (referrer) {
      const referrerReward = Number(
        await this.settingsService.getSettingValueOrDefault('REFERRAL_REWARD_REFERRER', '50'),
      );
      const referredReward = Number(
        await this.settingsService.getSettingValueOrDefault('REFERRAL_REWARD_REFERRED', '10'),
      );

      await this.walletService.rewardUser(referrer.id, referrerReward, `Referral reward for ${user.firstName}`);
      await this.walletService.rewardUser(user.id, referredReward, 'Signup referral bonus');
    }

    return user;
  }

  async listUsers(telegramId?: string, username?: string) {
    const where: any = {};

    if (telegramId) {
      where.telegramId = { equals: BigInt(telegramId) };
    }

    if (username) {
      where.username = { contains: username, mode: 'insensitive' };
    }

    return this.prisma.user.findMany({
      where,
      include: { wallet: true, withdrawals: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getUserByTelegramId(telegramId: bigint) {
    return this.prisma.user.findUnique({
      where: { telegramId },
      include: { wallet: true },
    });
  }
}
