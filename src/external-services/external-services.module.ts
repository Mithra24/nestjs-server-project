import { Module } from '@nestjs/common';
import { AzureEmailService } from './azure-email.service';
import { ConfigService } from '@nestjs/config';
import { AwsEmailServices } from './aws-mail.services';

@Module({
  providers: [AzureEmailService, ConfigService,AwsEmailServices],
})
export class ExternalServicesModule {}
