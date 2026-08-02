import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { WalletService } from '../wallet/wallet.service';
import { SettingsService } from '../settings/settings.service';

@Injectable()
export class WithdrawalsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly walletService: WalletService,
    private readonly settingsService: SettingsService,
  ) {}

  async listWithdrawals() {
    return this.prisma.withdrawal.findMany({
      include: { user: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async requestWithdrawal(userId: string, coins: number, method: string, account: string) {
    if (coins <= 0) {
      throw new BadRequestException('Withdrawal amount must be greater than zero');
    }

    const user = await this.prisma.user.findUnique({ where: { id: userId }, include: { wallet: true } });
    if (!user || !user.wallet) {
      throw new NotFoundException('User wallet not found');
    }

    const minimum = Number(
      await this.settingsService.getSettingValueOrDefault('MIN_WITHDRAWAL_COINS', '100'),
    );
    if (coins < minimum) {
      throw new BadRequestException(`Minimum withdrawal is ${minimum} coins`);
    }

    const coinToEtbRate = Number(
      await this.settingsService.getSettingValueOrDefault('COIN_TO_ETB_RATE', '0.1'),
    );

    const withdrawal = await this.prisma.withdrawal.create({
      data: {
        userId,
        coins,
        etb: coins * coinToEtbRate,
        method,
        account,
        status: 'PENDING',
      },
    });

    await this.walletService.holdPendingAmount(user.wallet.id, coins, `Withdrawal requested: ${withdrawal.id}`);

    return withdrawal;
  }

  async reviewWithdrawal(withdrawalId: string, status: 'APPROVED' | 'REJECTED') {
    const withdrawal = await this.prisma.withdrawal.findUnique({
      where: { id: withdrawalId },
      include: { user: { include: { wallet: true } } },
    });
    if (!withdrawal) {
      throw new NotFoundException('Withdrawal not found');
    }

    if (withdrawal.status !== 'PENDING') {
      throw new BadRequestException('Only pending withdrawals can be reviewed');
    }

    if (!withdrawal.user?.wallet) {
      throw new NotFoundException('User wallet not found');
    }

    if (status === 'REJECTED') {
      await this.walletService.releasePendingAmount(
        withdrawal.user.wallet.id,
        withdrawal.coins,
        `Withdrawal rejected: ${withdrawal.id}`,
      );
    }

    return this.prisma.withdrawal.update({
      where: { id: withdrawalId },
      data: {
        status,
        reviewedAt: new Date(),
      },
    });
  }

  async markPaid(withdrawalId: string) {
    const withdrawal = await this.prisma.withdrawal.findUnique({
      where: { id: withdrawalId },
      include: { user: { include: { wallet: true } } },
    });
    if (!withdrawal) {
      throw new NotFoundException('Withdrawal not found');
    }

    if (withdrawal.status !== 'APPROVED') {
      throw new BadRequestException('Only approved withdrawals can be marked paid');
    }

    if (!withdrawal.user?.wallet) {
      throw new NotFoundException('User wallet not found');
    }

    await this.walletService.finalizeWithdrawal(
      withdrawal.user.wallet.id,
      withdrawal.coins,
      `Withdrawal paid: ${withdrawal.id}`,
    );

    return this.prisma.withdrawal.update({
      where: { id: withdrawalId },
      data: {
        status: 'PAID',
        paidAt: new Date(),
      },
    });
  }

  async getWithdrawal(withdrawalId: string) {
    const withdrawal = await this.prisma.withdrawal.findUnique({ where: { id: withdrawalId } });
    if (!withdrawal) {
      throw new NotFoundException('Withdrawal not found');
    }
    return withdrawal;
  }
}
