import { forwardRef, Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './jwt/jwt.strategy';
import { PrismaModule } from '../prisma/prisma.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { GlobalAuthGuard } from './core/global-auth.guard';
import { UserIdService } from './core/user-id.services';
import { TokenService } from './core/token.service';
import {
  ACGuard,
  AccessControlModule,
  RolesBuilder,
} from 'nest-access-control';
import { DefaultAuthGuard } from './jwt/core/default-auth.guard';
import { AuthController } from './auth.controller';
import { JwtModule } from '@nestjs/jwt';
import { AzureEmailService } from 'src/external-services/azure-email.service';
import { AwsEmailServices } from 'src/external-services/aws-mail.services';

// Define roles as a plain object or use the correct RolesBuilder pattern
const roles = new RolesBuilder();

roles
  .grant('user')
  .readOwn('profile')
  .updateOwn('profile')
  .grant('admin')
  .readAny('profile')
  .updateAny('profile')
  .deleteAny('profile')
  .createAny('user')
  .readAny('user')
  .updateAny('user')
  .deleteAny('user');

@Module({
  imports: [
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET_KEY'),
      }),
    }),
    PrismaModule,
    ConfigModule,
    AccessControlModule.forRoles(roles),
  ],
  providers: [
    AuthService,
    JwtStrategy,
    UserIdService,
    TokenService,
    GlobalAuthGuard,
    ACGuard,
    DefaultAuthGuard,
    AzureEmailService,
    AwsEmailServices,
  ],
  controllers: [AuthController],
  exports: [
    AuthService,
    TokenService,
    GlobalAuthGuard,
    DefaultAuthGuard,
    AccessControlModule,
  ],
})
export class AuthModule {}
