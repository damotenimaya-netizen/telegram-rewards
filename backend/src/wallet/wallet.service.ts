import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class WalletService {
  constructor(private readonly prisma: PrismaService) {}

  async createDefaultWallet(userId: string) {
    return this.prisma.wallet.create({
      data: {
        userId,
        coins: 0,
        pending: 0,
        withdrawn: 0,
      },
    });
  }

  async getWalletByTelegramId(telegramId: bigint) {
    const user = await this.prisma.user.findUnique({
      where: { telegramId },
      include: {
        wallet: {
          include: { transactions: true },
        },
      },
    });

    return user?.wallet ?? null;
  }

  async getTransactionsByTelegramId(telegramId: bigint) {
    const wallet = await this.getWalletByTelegramId(telegramId);
    return wallet?.transactions ?? [];
  }

  async recordTransaction(walletId: string, type: 'CREDIT' | 'DEBIT', amount: number, description: string) {
    if (amount <= 0) {
      throw new BadRequestException('Amount must be greater than zero');
    }

    const wallet = await this.prisma.wallet.findUnique({ where: { id: walletId } });
    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }

    const delta = type === 'CREDIT' ? amount : -amount;
    return this.prisma.$transaction([
      this.prisma.wallet.update({
        where: { id: walletId },
        data: {
          coins: { increment: delta },
        },
      }),
      this.prisma.walletTransaction.create({
        data: {
          walletId,
          type,
          amount,
          description,
        },
      }),
    ]);
  }

  async rewardUser(userId: string, amount: number, reason: string) {
    const wallet = await this.prisma.wallet.findUnique({ where: { userId } });
    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }

    const [, transaction] = await this.recordTransaction(wallet.id, 'CREDIT', amount, reason);
    return { walletId: wallet.id, transaction };
  }

  async holdPendingAmount(walletId: string, amount: number, description: string) {
    if (amount <= 0) {
      throw new BadRequestException('Amount must be greater than zero');
    }

    const wallet = await this.prisma.wallet.findUnique({ where: { id: walletId } });
    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }

    if (wallet.coins < amount) {
      throw new BadRequestException('Insufficient available balance');
    }

    return this.prisma.$transaction([
      this.prisma.wallet.update({
        where: { id: walletId },
        data: {
          coins: { decrement: amount },
          pending: { increment: amount },
        },
      }),
      this.prisma.walletTransaction.create({
        data: {
          walletId,
          type: 'DEBIT',
          amount,
          description,
        },
      }),
    ]);
  }

  async releasePendingAmount(walletId: string, amount: number, description: string) {
    if (amount <= 0) {
      throw new BadRequestException('Amount must be greater than zero');
    }

    const wallet = await this.prisma.wallet.findUnique({ where: { id: walletId } });
    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }

    if (wallet.pending < amount) {
      throw new BadRequestException('Insufficient pending balance');
    }

    return this.prisma.$transaction([
      this.prisma.wallet.update({
        where: { id: walletId },
        data: {
          coins: { increment: amount },
          pending: { decrement: amount },
        },
      }),
      this.prisma.walletTransaction.create({
        data: {
          walletId,
          type: 'CREDIT',
          amount,
          description,
        },
      }),
    ]);
  }

  async finalizeWithdrawal(walletId: string, amount: number, description: string) {
    if (amount <= 0) {
      throw new BadRequestException('Amount must be greater than zero');
    }

    const wallet = await this.prisma.wallet.findUnique({ where: { id: walletId } });
    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }

    if (wallet.pending < amount) {
      throw new BadRequestException('Insufficient pending balance');
    }

    return this.prisma.$transaction([
      this.prisma.wallet.update({
        where: { id: walletId },
        data: {
          pending: { decrement: amount },
          withdrawn: { increment: amount },
        },
      }),
      this.prisma.walletTransaction.create({
        data: {
          walletId,
          type: 'DEBIT',
          amount,
          description,
        },
      }),
    ]);
  }
}
