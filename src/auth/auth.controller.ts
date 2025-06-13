import { Body, Controller, Get, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthLoginCreateDto } from './dto/auth.dto';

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
}
