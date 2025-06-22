import { Module } from '@nestjs/common';
import { AzureEmailService } from './azure-email.service';
import { ConfigService } from '@nestjs/config';

@Module({
  providers: [AzureEmailService, ConfigService],
})
export class ExternalServicesModule {}
