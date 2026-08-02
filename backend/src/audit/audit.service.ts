import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async logAdminAction(params: {
    adminUserId?: string;
    action: string;
    targetType?: string;
    targetId?: string;
    metadata?: Record<string, any>;
  }) {
    return this.prisma.adminAuditLog.create({
      data: {
        adminUserId: params.adminUserId,
        action: params.action,
        targetType: params.targetType,
        targetId: params.targetId,
        metadata: params.metadata ?? {},
      },
    });
  }
}
