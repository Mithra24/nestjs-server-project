import { Module } from '@nestjs/common';
import { RazorPayService } from './razor-pay.service';
import { RazorPayController } from './razor-pay.controller';
import { ConfigService } from '@nestjs/config';

@Module({
  providers: [RazorPayService,ConfigService],
  controllers: [RazorPayController]
})
export class RazorPayModule {}
