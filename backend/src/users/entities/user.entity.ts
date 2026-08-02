import { Wallet } from '@prisma/client';

export class UserEntity {
  id: string;
  telegramId: bigint;
  username?: string;
  firstName: string;
  lastName?: string;
  referralCode: string;
  referredBy?: string;
  createdAt: Date;
  wallet?: Wallet;
}
