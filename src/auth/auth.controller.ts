import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import {
  AuthLoginCreateDto,
  EmailVerificationDto,
  LoginOtpValidataionDto,
  ProcessPasswordResetDto,
  RequestPasswordResetDto,
  RequestVerificatioDto,
} from './dto/auth.dto';
import { Request, request } from 'express';
import { UserIdService } from './core/user-id.services';
import { privateDecrypt } from 'crypto';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly userIdService: UserIdService,
  ) {}

  @Post('login')
  async login(@Body() authLoginCreateDto: AuthLoginCreateDto) {
    return this.authService.login(authLoginCreateDto);
  }

  @Post('createAccount')
  async createAccount(@Body() authLoginCreateDto: AuthLoginCreateDto) {
    return this.authService.createAccount(authLoginCreateDto);
  }

  @Post('request-password-reset')
  async requestPasswordReset(
    @Body() requestPasswordResetDto: RequestPasswordResetDto,
  ) {
    return this.authService.requestPasswordReset(requestPasswordResetDto);
  }

  @Patch('request-password-reset')
  async processPasswordReset(
    @Body() processPasswordResetDto: ProcessPasswordResetDto,
  ) {
    return this.authService.processPasswordReset(processPasswordResetDto);
  }

  @Post('verify-email')
  async emailVerification(@Body() emailVerificationDto: EmailVerificationDto) {
    return this.authService.verifyEmail(emailVerificationDto);
  }

  @Post('request-verify-account')
  async requestVerification(
    @Req() req: Request,
    @Body() requestVerificatioDto: RequestVerificatioDto,
  ) {
    const user = this.userIdService.extractUserId(req);

    if (!user) {
      throw new BadRequestException('something went wrong');
    } else {
      return this.authService.triggerEmailVerification(
        user,
        requestVerificatioDto,
      );
    }
  }

  @Post('web-login')
  async requestLoginOtp(@Body() requestVerificatioDto:RequestVerificatioDto){
    return this.authService.triggerLoginOtp(requestVerificatioDto);
  }

  @Post('otp-validate')
  async otpLoginValidation(@Body() loginOtpValidataionDto:LoginOtpValidataionDto){
    return this.authService.loginOtpValidataion(loginOtpValidataionDto);
  }
}
