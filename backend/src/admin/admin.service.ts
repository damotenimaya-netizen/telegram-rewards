import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async findByUsername(username: string) {
    return this.prisma.adminUser.findUnique({ where: { username } });
  }

  async validateAdmin(username: string, password: string) {
    const admin = await this.findByUsername(username);
    if (!admin) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const valid = await bcrypt.compare(password, admin.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials');
    }
    return admin;
  }

  async getDashboardStats() {
    const [totalUsers, totalTasks, pendingWithdrawals, paidWithdrawals, walletAggregate, newUsersToday] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.task.count(),
      this.prisma.withdrawal.count({ where: { status: 'PENDING' } }),
      this.prisma.withdrawal.count({ where: { status: 'PAID' } }),
      this.prisma.wallet.aggregate({ _sum: { withdrawn: true } }),
      this.prisma.user.count({ where: { createdAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) } } }),
    ]);

    return {
      totalUsers,
      totalTasks,
      pendingWithdrawals,
      paidWithdrawals,
      coinsDistributed: walletAggregate._sum.withdrawn ?? 0,
      newUsersToday,
    };
  }
}
