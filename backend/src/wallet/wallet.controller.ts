import { Controller, Get, Param, NotFoundException } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { WalletService } from './wallet.service';

@ApiTags('wallet')
@Controller('wallet')
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  @Get(':telegramId')
  async getWallet(@Param('telegramId') telegramId: string) {
    const wallet = await this.walletService.getWalletByTelegramId(BigInt(telegramId));
    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }
    return {
      coins: wallet.coins,
      pending: wallet.pending,
      withdrawn: wallet.withdrawn,
    };
  }

  @Get(':telegramId/transactions')
  async getTransactions(@Param('telegramId') telegramId: string) {
    const transactions = await this.walletService.getTransactionsByTelegramId(BigInt(telegramId));
    return { transactions };
  }
}
