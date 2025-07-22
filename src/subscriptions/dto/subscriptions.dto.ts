import { IsInt, IsNotEmpty, IsPositive, IsString } from 'class-validator';

export class CreateSubscriptionDto {
  @IsInt({ message: 'Amount must be an integer (in paise)' })
  @IsPositive({ message: 'Amount must be a positive number' })
  amount: number;

  @IsString({ message: 'currency should be string' })
  @IsNotEmpty({ message: 'currency should not be empty' })
  currency: string;

  @IsString({ message: 'planId should be string' })
  @IsNotEmpty({ message: 'planId should not be empty' })
  planId: string;
}
