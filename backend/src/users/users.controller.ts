import { Controller, Post, Body, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { TelegramAuthDto } from './dto/telegram-auth.dto';
import { TelegramAuthService } from './telegram-auth.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(
    private readonly userService: UserService,
    private readonly telegramAuthService: TelegramAuthService,
  ) {}

  @Post('register')
  async register(@Body() createUserDto: CreateUserDto) {
    const user = await this.userService.createUser(createUserDto);
    return { user: this.serializeUser(user) };
  }

  @Post('auth/telegram')
  async authenticateTelegram(@Body() dto: TelegramAuthDto) {
    return this.telegramAuthService.authenticate(dto.initData);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get()
  async listUsers(@Query('telegramId') telegramId?: string, @Query('username') username?: string) {
    const users = await this.userService.listUsers(telegramId, username);
    return users.map((user) => this.serializeUser(user));
  }

  @Get(':telegramId')
  async getUser(@Param('telegramId') telegramId: string) {
    const user = await this.userService.getUserByTelegramId(BigInt(telegramId));
    return this.serializeUser(user);
  }

  private convertBigInts(value: any): any {
    if (value === null || value === undefined) {
      return value;
    }

    if (typeof value === 'bigint') {
      return value.toString();
    }

    if (value instanceof Date) {
      return value;
    }

    if (Array.isArray(value)) {
      return value.map((item) => this.convertBigInts(item));
    }

    if (typeof value === 'object') {
      return Object.fromEntries(
        Object.entries(value).map(([key, item]) => [key, this.convertBigInts(item)]),
      );
    }

    return value;
  }

  private serializeWallet(wallet: any) {
    if (!wallet) {
      return null;
    }

    return this.convertBigInts({
      ...wallet,
      transactions: wallet.transactions?.map((tx: any) => ({
        ...tx,
        amount: tx.amount,
      })),
    });
  }

  private serializeUser(user: any) {
    if (!user) {
      return null;
    }

    return this.convertBigInts({
      ...user,
      telegramId: user.telegramId?.toString(),
      wallet: this.serializeWallet(user.wallet),
    });
  }
}
