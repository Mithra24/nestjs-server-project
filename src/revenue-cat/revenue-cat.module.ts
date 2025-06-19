import { Module } from '@nestjs/common';
import { RevenueCatController } from './revenue-cat.controller';
import { RevenueCatService } from './revenue-cat.service';
import { UserIdService } from 'src/auth/core/user-id.services';
import { TokenService } from 'src/auth/core/token.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Module({
  controllers: [RevenueCatController],
  providers: [
    RevenueCatService,
    UserIdService,
    TokenService,
    JwtService,
    ConfigService,
  ],
})
export class RevenueCatModule {}
