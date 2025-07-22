import { IsInt, IsNotEmpty, IsPositive, IsString } from 'class-validator';

export class CreateOrderDto {
  @IsNotEmpty()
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

export class VerifyPaymentDto{

  @IsString({ message: 'orderId should be string' })
  @IsNotEmpty({ message: 'orderId should not be empty' })
  razorpay_order_id: string;

  @IsString({ message: 'paymentId should be string' })
  @IsNotEmpty({ message: 'paymentId should not be empty' })
  razorpay_payment_id: string;

  @IsString({ message: 'signature should be string' })
  @IsNotEmpty({ message: 'signature should not be empty' })
  razorpay_signature: string;

}