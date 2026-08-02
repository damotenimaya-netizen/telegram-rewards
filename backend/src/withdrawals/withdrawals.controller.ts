import { Controller, Post, Body, Patch, Param, Get, UseGuards, Request } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { WithdrawalsService } from './withdrawals.service';
import { AuditService } from '../audit/audit.service';
import { RequestWithdrawalDto } from './dto/request-withdrawal.dto';
import { ReviewWithdrawalDto } from './dto/review-withdrawal.dto';

@ApiTags('withdrawals')
@Controller('withdrawals')
export class WithdrawalsController {
  constructor(
    private readonly withdrawalsService: WithdrawalsService,
    private readonly auditService: AuditService,
  ) {}

  @Post('request')
  async requestWithdrawal(@Body() dto: RequestWithdrawalDto) {
    return this.withdrawalsService.requestWithdrawal(dto.userId, dto.coins, dto.method, dto.account);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get()
  async listWithdrawals() {
    return this.withdrawalsService.listWithdrawals();
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch(':id/review')
  async reviewWithdrawal(@Request() req: any, @Param('id') id: string, @Body() dto: ReviewWithdrawalDto) {
    const withdrawal = await this.withdrawalsService.getWithdrawal(id);
    const result = await this.withdrawalsService.reviewWithdrawal(id, dto.status);
    await this.auditService.logAdminAction({
      adminUserId: req.user?.userId,
      action: dto.status === 'APPROVED' ? 'Approve withdrawal' : 'Reject withdrawal',
      targetType: 'Withdrawal',
      targetId: id,
      metadata: { userId: withdrawal.userId, amount: withdrawal.coins, status: dto.status },
    });
    return result;
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch(':id/paid')
  async markPaid(@Request() req: any, @Param('id') id: string) {
    const withdrawal = await this.withdrawalsService.getWithdrawal(id);
    const result = await this.withdrawalsService.markPaid(id);
    await this.auditService.logAdminAction({
      adminUserId: req.user?.userId,
      action: 'Mark withdrawal paid',
      targetType: 'Withdrawal',
      targetId: id,
      metadata: { userId: withdrawal.userId, amount: withdrawal.coins, method: withdrawal.method },
    });
    return result;
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async getWithdrawal(@Param('id') id: string) {
    return this.withdrawalsService.getWithdrawal(id);
  }
}
