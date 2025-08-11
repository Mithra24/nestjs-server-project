import { IsEmail, isNotEmpty, IsNotEmpty, IsString } from 'class-validator';

export class AuthLoginCreateDto {
  @IsEmail({}, { message: 'email must be a valid email' })
  @IsNotEmpty({ message: 'email is required' })
  email!: string;

  @IsString({ message: 'password must be a string' })
  @IsNotEmpty({ message: 'password is required' })
  password!: string;
}

export class RequestPasswordResetDto {
  @IsEmail({}, { message: 'email must be a valid email' })
  @IsNotEmpty({ message: 'email is required' })
  email!: string;
}

export class ProcessPasswordResetDto {
  @IsString({message:'reset token should be string'})
  @IsNotEmpty({ message: 'resetToken is required' })
  resetToken!: string;

  @IsString({ message: 'password must be a string' })
  @IsNotEmpty({ message: 'password is required' })
  password!: string;
}

export class EmailVerificationDto{
  @IsString({ message: 'password must be a string' })
  @IsNotEmpty({ message: 'password is required' })
  verifyToken!: string;
}

export class RequestVerificatioDto{
  @IsEmail({},{message:'email should be valid'})
  @IsNotEmpty({message:'email should not be empty'})
  email : string;
}

export class LoginOtpValidataionDto{
  @IsEmail({},{message:'email should be valid'})
  @IsNotEmpty({message:'email should not be empty'})
  email : string;
  @IsString({message:' otp should be string'})
  @IsNotEmpty({ message: 'otp is required' })
  otp!: string;

}