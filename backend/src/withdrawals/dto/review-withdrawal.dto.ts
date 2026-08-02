import { ApiProperty } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';

export class ReviewWithdrawalDto {
  @ApiProperty({ enum: ['APPROVED', 'REJECTED'] })
  @IsEnum(['APPROVED', 'REJECTED'] as const)
  status!: 'APPROVED' | 'REJECTED';
}
