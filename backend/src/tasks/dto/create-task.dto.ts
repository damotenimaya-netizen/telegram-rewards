import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsEnum, IsInt, IsDateString } from 'class-validator';

export enum TaskType {
  TELEGRAM_CHANNEL = 'TELEGRAM_CHANNEL',
  TELEGRAM_GROUP = 'TELEGRAM_GROUP',
  WEBSITE = 'WEBSITE',
  SOCIAL = 'SOCIAL',
  VIDEO = 'VIDEO',
  DAILY = 'DAILY',
  ONE_TIME = 'ONE_TIME',
  CUSTOM = 'CUSTOM',
}

export class CreateTaskDto {
  @ApiProperty({ description: 'Task title' })
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiProperty({ description: 'Task description' })
  @IsString()
  description!: string;

  @ApiProperty({ enum: TaskType })
  @IsEnum(TaskType)
  type!: TaskType;

  @ApiProperty({ description: 'Coin reward for completing the task' })
  @IsInt()
  rewardCoins!: number;

  @ApiPropertyOptional({ description: 'Start date for the task' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ description: 'End date for the task' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ description: 'Maximum number of completions per user' })
  @IsOptional()
  @IsInt()
  maxCompletions?: number;

  @ApiPropertyOptional({ description: 'Verification method for the task' })
  @IsOptional()
  @IsString()
  verificationMethod?: string;
}
