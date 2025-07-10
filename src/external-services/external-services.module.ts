import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AwsEmailServices } from './aws-mail.services';

@Module({
  providers: [ ConfigService,AwsEmailServices],
})
export class ExternalServicesModule {}
