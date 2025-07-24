import { IsInt, IsNotEmpty, IsPositive, IsString } from 'class-validator';

export class CreateSubscriptionDto {
  @IsString({ message: 'planId should be string' })
  @IsNotEmpty({ message: 'planId should not be empty' })
  planId: string;
}

export class CreateXsollaTokenDto {
  @IsString({ message: 'userid should be string' })
  @IsNotEmpty({ message: 'user id should not be empty' })
  userid: string;

  @IsInt({ message: 'Amount must be an integer (in paise)' })
  @IsPositive({ message: 'Amount must be a positive number' })
  amount: number;

  @IsString({ message: 'currency should be string' })
  @IsNotEmpty({ message: 'currency should not be empty' })
  currency: string;
}

export class VerifyRazorpayPaymentDto {
  @IsString({ message: 'razorpay_payment_id should be string' })
  @IsNotEmpty({ message: 'razorpay_payment_id should not be empty' })
  razorpay_payment_id: string;

  @IsString({ message: 'razorpay_order_id should be string' })
  @IsNotEmpty({ message: 'razorpay_order_id should not be empty' })
  razorpay_order_id: string;
  
  @IsString({ message: 'razorpay_signature should be string' })
  @IsNotEmpty({ message: 'razorpay_signature should not be empty' })
  razorpay_signature: string;
}
