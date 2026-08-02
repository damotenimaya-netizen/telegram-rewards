import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { UserService } from './users.service';
import { UsersController } from './users.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { WalletModule } from '../wallet/wallet.module';
import { SettingsModule } from '../settings/settings.module';
import { TelegramAuthService } from './telegram-auth.service';

@Module({
  imports: [PrismaModule, WalletModule, SettingsModule, ConfigModule],
  controllers: [UsersController],
  providers: [UserService, TelegramAuthService],
})
export class UsersModule {}
