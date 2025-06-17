import { Module } from '@nestjs/common';
import { AppProjectsController } from './app-projects.controller';
import { AppProjectsService } from './app-projects.service';
import { UserIdService } from 'src/auth/core/user-id.services';
import { TokenService } from 'src/auth/core/token.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Module({
  controllers: [AppProjectsController],
  providers: [
    AppProjectsService,
    UserIdService,
    TokenService,
    JwtService,
    ConfigService,
  ],
})
export class AppProjectsModule {}
