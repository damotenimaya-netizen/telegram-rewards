import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsEnum, IsInt, IsDateString } from 'class-validator';
import { TaskType } from './create-task.dto';

export enum TaskStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  COMPLETED = 'COMPLETED',
}

export class UpdateTaskDto {
  @ApiPropertyOptional({ description: 'Task title' })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional({ description: 'Task description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ enum: TaskType })
  @IsOptional()
  @IsEnum(TaskType)
  type?: TaskType;

  @ApiPropertyOptional({ description: 'Coin reward for completing the task' })
  @IsOptional()
  @IsInt()
  rewardCoins?: number;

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

  @ApiPropertyOptional({ description: 'Task status' })
  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;
}
