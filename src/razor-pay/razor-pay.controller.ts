import { Body, Controller, Post } from '@nestjs/common';
import { CreateOrderDto, VerifyPaymentDto } from './dto/razorpay.dto';
import { RazorPayService } from './razor-pay.service';

@Controller('razor-pay')
export class RazorPayController {
  constructor(private readonly razorPayServices: RazorPayService) {}

  @Post('create-order')
  async createOrder(@Body() createOrderDto: CreateOrderDto) {
    return this.razorPayServices.createOrder(createOrderDto);
  }
  
  @Post('verify')
  verifyPayment(
    @Body() verifyPaymentDto:VerifyPaymentDto) {
    return this.razorPayServices.verifyPayment(verifyPaymentDto);
  }
}
