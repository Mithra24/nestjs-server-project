import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class AuthLoginCreateDto {
  @IsEmail({},{ message: 'email must be a valid email' })
  @IsNotEmpty({ message: 'email is required' })
  email!: string;

  @IsString({ message: 'password must be a string' })
  @IsNotEmpty({ message: 'password is required' })
  password!: string;
}
