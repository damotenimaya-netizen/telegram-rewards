import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsNumber } from 'class-validator';

export class RequestWithdrawalDto {
  @ApiProperty({ description: 'User ID' })
  @IsString()
  @IsNotEmpty()
  userId!: string;

  @ApiProperty({ description: 'Amount of coins to withdraw' })
  @IsNumber()
  coins!: number;

  @ApiProperty({ description: 'Withdrawal method' })
  @IsString()
  @IsNotEmpty()
  method!: string;

  @ApiProperty({ description: 'Withdrawal account or wallet address' })
  @IsString()
  @IsNotEmpty()
  account!: string;
}
