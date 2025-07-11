import { Body, Controller, Get, Patch, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import {
  AuthLoginCreateDto,
  EmailVerificationDto,
  ProcessPasswordResetDto,
  RequestPasswordResetDto,
} from './dto/auth.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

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
    return this.authService.processPasswordReset(
      processPasswordResetDto,
    );
  }

  @Post('verify-email')
  async emailVerification(@Body() emailVerificationDto:EmailVerificationDto){
    return this.authService.verifyEmail(emailVerificationDto);

  }
}
