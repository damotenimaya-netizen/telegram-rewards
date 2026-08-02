import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { WalletService } from '../wallet/wallet.service';
import { CreateTaskDto } from './dto/create-task.dto';

@Injectable()
export class TasksService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly walletService: WalletService,
  ) {}

  async listTasks() {
    return this.prisma.task.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async getTask(id: string) {
    const task = await this.prisma.task.findUnique({ where: { id } });
    if (!task) {
      throw new NotFoundException('Task not found');
    }
    return task;
  }

  async createTask(dto: CreateTaskDto) {
    return this.prisma.task.create({
      data: {
        title: dto.title,
        description: dto.description,
        type: dto.type,
        rewardCoins: dto.rewardCoins,
        status: 'ACTIVE',
        startDate: dto.startDate ? new Date(dto.startDate) : null,
        endDate: dto.endDate ? new Date(dto.endDate) : null,
        maxCompletions: dto.maxCompletions ?? null,
        verificationMethod: dto.verificationMethod,
      },
    });
  }

  async updateTask(id: string, dto: any) {
    await this.getTask(id);
    return this.prisma.task.update({
      where: { id },
      data: {
        title: dto.title,
        description: dto.description,
        type: dto.type,
        rewardCoins: dto.rewardCoins,
        status: dto.status,
        startDate: dto.startDate ? new Date(dto.startDate) : undefined,
        endDate: dto.endDate ? new Date(dto.endDate) : undefined,
        maxCompletions: dto.maxCompletions,
        verificationMethod: dto.verificationMethod,
      },
    });
  }

  async deleteTask(id: string) {
    await this.getTask(id);
    return this.prisma.task.delete({ where: { id } });
  }

  async completeTask(taskId: string, telegramId: string) {
    const task = await this.getTask(taskId);
    const user = await this.prisma.user.findUnique({ where: { telegramId: BigInt(telegramId) } });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (task.maxCompletions) {
      const completions = await this.prisma.taskCompletion.count({
        where: { taskId, userId: user.id, status: 'COMPLETED' },
      });

      if (completions >= task.maxCompletions) {
        throw new BadRequestException('Max completions reached');
      }
    }

    return this.prisma.taskCompletion.create({
      data: {
        taskId,
        userId: user.id,
        status: 'PENDING',
        rewardGiven: false,
        completedAt: new Date(),
      },
    });
  }

  async verifyTaskCompletion(completionId: string) {
    const completion = await this.prisma.taskCompletion.findUnique({
      where: { id: completionId },
      include: { task: true, user: { include: { wallet: true } } },
    });

    if (!completion) {
      throw new NotFoundException('Task completion not found');
    }

    if (completion.status === 'COMPLETED') {
      throw new BadRequestException('Task completion has already been verified');
    }

    if (!completion.user || !completion.user.wallet) {
      throw new NotFoundException('User wallet not found');
    }

    await this.walletService.rewardUser(
      completion.user.id,
      completion.task.rewardCoins,
      `Task reward: ${completion.task.title}`,
    );

    return this.prisma.taskCompletion.update({
      where: { id: completionId },
      data: {
        status: 'COMPLETED',
        rewardGiven: true,
        verifiedAt: new Date(),
      },
    });
  }

  async getUserCompletions(telegramId: string) {
    const user = await this.prisma.user.findUnique({ where: { telegramId: BigInt(telegramId) } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.prisma.taskCompletion.findMany({
      where: { userId: user.id },
      orderBy: { completedAt: 'desc' },
      include: { task: true },
    });
  }
}
