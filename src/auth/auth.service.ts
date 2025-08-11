import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotAcceptableException,
  UnauthorizedException,
} from '@nestjs/common';
import {
  AuthLoginCreateDto,
  EmailVerificationDto,
  LoginOtpValidataionDto,
  ProcessPasswordResetDto,
  RequestPasswordResetDto,
  RequestVerificatioDto,
} from './dto/auth.dto';
import { hash as bcryptHash, compare as bcryptCompare } from 'bcrypt';
import { PrismaService } from 'src/prisma/prisma.service';
import { TokenService } from './core/token.service';
import * as cuid from 'cuid';
import { AwsEmailServices } from 'src/external-services/aws-mail.services';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tokenService: TokenService,
    private readonly awsEmailService: AwsEmailServices,
  ) {}
  async login(authLoginCreateDto: AuthLoginCreateDto): Promise<{
    accessToken: string | null;
    isAccountPendingVerification: boolean;
    isAccountCreated?: boolean;
    isPasswordCreated?: boolean;
  }> {
    const { email, password } = authLoginCreateDto;

    if (!email || !password) {
      throw new BadRequestException('Username and password are required');
    }

    const userData = await this.prisma.userCredential.findFirst({
      where: {
        User: {
          email: email,
        },
        isActive: true,
      },
      select: {
        userId: true,
        password: true,
        User: {
          select: {
            isEmailVerified: true,
          },
        },
      },
    });

    if (!userData || !userData.password) {
      throw new NotAcceptableException('No account exists for this user');
    }

    const isValidPassword = await bcryptCompare(password, userData?.password);

    if (!isValidPassword) {
      throw new UnauthorizedException('Invalid credentials');
    } else {
      const token = await this.tokenService.createToken(userData.userId);
      return {
        accessToken: token.accessToken,
        isAccountPendingVerification: !userData?.User?.isEmailVerified,
      };
    }
  }

  async createAccount(authLoginCreateDto: AuthLoginCreateDto): Promise<{
    message: string;
    accessToken: string;
    isAccountPendingVerification: boolean;
    isAccountCreated?: boolean;
  }> {
    const { email, password } = authLoginCreateDto;

    if (!email || !password) {
      throw new BadRequestException('Username and password are required');
    }

    const existingUser = await this.prisma.user.findFirst({
      where: {
        email: email,
      },
      select: {
        id: true,
        isEmailVerified: true,
        UserCredential: {
          where: {
            isActive: true,
          },
          select: {
            id: true,
            password: true,
          },
        },
      },
    });

    if (existingUser && existingUser.UserCredential.length > 0) {
      throw new BadRequestException('Account already exists');
    } else if (
      existingUser &&
      existingUser?.id &&
      existingUser?.UserCredential.length === 0
    ) {
      const hashedPassword = await bcryptHash(password, 10);

      const user = await this.prisma.userCredential.create({
        data: {
          password: hashedPassword,
          isActive: true,
          User: {
            connect: { id: existingUser.id },
          },
        },
      });

      const token = await this.tokenService.createToken(existingUser?.id);
      return {
        message: 'success',
        accessToken: token.accessToken,
        isAccountPendingVerification: !existingUser.isEmailVerified,
        isAccountCreated: false,
      };
    } else {
      const hashedPassword = await bcryptHash(password, 10);

      const user = await this.prisma.user.create({
        data: {
          email: email,
          UserCredential: {
            create: {
              password: hashedPassword,
              isActive: true,
            },
          },
        },
      });

      const token = await this.tokenService.createToken(user.id);
      return {
        message: 'success',
        accessToken: token.accessToken,
        isAccountCreated: true,
        isAccountPendingVerification: !user.isEmailVerified,
      };
    }
  }

  async requestPasswordReset(
    requestPasswordResetDto: RequestPasswordResetDto,
  ): Promise<{
    message: string;
  }> {
    const { email } = requestPasswordResetDto;

    if (!email) {
      throw new BadRequestException('Email is required');
    }

    const user = await this.prisma.user.findFirst({
      where: {
        email: email,
      },
      select: {
        id: true,
        UserCredential: {
          where: {
            isActive: true,
          },
          select: {
            id: true,
          },
        },
      },
    });

    if (!user || user.UserCredential.length === 0) {
      throw new NotAcceptableException('No account exists for this user');
    }

    const resetToken = cuid();

    const transactionDate = new Date();

    await this.prisma.$transaction(async () => {
      await this.prisma.userAccountResetTokens.updateMany({
        where: {
          userId: user.id,
        },
        data: {
          isRedeemed: true,
          updatedAt: transactionDate,
        },
      });

      await this.prisma.userAccountResetTokens.create({
        data: {
          id: resetToken,
          userId: user.id,
          isRedeemed: false,
          createdAt: transactionDate,
        },
      });
    });

    // await this.azureEmailService.sendResetEmail(email, resetToken);

    await this.awsEmailService.sendEmail(email, resetToken);

    return {
      message:
        'Password reset email sent successfully. Please check your inbox.',
    };
  }
  async processPasswordReset(processPasswordResetDto: ProcessPasswordResetDto) {
    const { resetToken, password } = processPasswordResetDto;

    if (!resetToken || !password) {
      throw new BadRequestException('Reset token and password are required');
    }

    const userResetToken = await this.prisma.userAccountResetTokens.findFirst({
      where: {
        id: resetToken,
        isRedeemed: false,
      },
      select: {
        userId: true,
      },
    });

    if (!userResetToken) {
      throw new NotAcceptableException('Invalid or expired reset token');
    }

    const hashedPassword = await bcryptHash(password, 10);

    const transactionDate = new Date();
    await this.prisma.$transaction(async () => {
      await this.prisma.userCredential.updateMany({
        where: {
          userId: userResetToken.userId,
        },
        data: {
          isActive: false,
          updatedAt: transactionDate,
        },
      });

      await Promise.all([
        this.prisma.userAccountResetTokens.update({
          where: {
            id: resetToken,
          },
          data: {
            isRedeemed: true,
            updatedAt: transactionDate,
          },
        }),

        this.prisma.userCredential.create({
          data: {
            password: hashedPassword,
            isActive: true,
            createdAt: transactionDate,
            User: {
              connect: { id: userResetToken.userId },
            },
          },
        }),
      ]);
    });

    return {
      message:
        'Password reset successfully. You can now log in with your new password.',
    };
  }

  async triggerEmailVerification(
    userId: string,
    requestVerificatioDto: RequestVerificatioDto,
  ): Promise<{
    message: string;
    email: string;
  }> {
    const token = cuid();

    const { email } = requestVerificatioDto;

    if (!email) {
      throw new BadRequestException('email is required to do process');
    }

    const userExists = await this.prisma.user.findFirst({
      where: {
        email: email,
        isEmailVerified: false,
      },
      select: {
        id: true,
      },
    });

    if (!userExists) {
      throw new BadRequestException('user does not exists');
    }

    const transaction = await this.prisma.$transaction(async () => {
      await this.prisma.userAccountResetTokens.updateMany({
        where: {
          userId: userId,
          isRedeemed: false,
        },
        data: {
          isRedeemed: true,
        },
      });

      return await this.prisma.userAccountResetTokens.create({
        data: {
          id: token,
          userId: userId,
          isRedeemed: false,
          createdAt: new Date(),
        },
      });
    });

    if (transaction) {
      this.awsEmailService.sendVerificationEmail(email, token);
      return {
        message:
          'Verification token is sent to the mail. Please check your inbox...',
        email: email,
      };
    } else {
      throw new InternalServerErrorException(
        'verification mail was not sent because of some issue',
      );
    }
  }

  async verifyEmail(
    emailVerificationDto: EmailVerificationDto,
  ): Promise<{ message: string }> {
    const { verifyToken } = emailVerificationDto;

    if (!verifyToken) {
      throw new BadRequestException('verify token is required');
    }

    const token = await this.prisma.userAccountResetTokens.findFirst({
      where: {
        id: verifyToken,
        isRedeemed: false,
      },
      select: {
        userId: true,
      },
    });

    if (!token) {
      throw new BadRequestException('token is not valid or expired');
    }

    const verifyTransaction = await this.prisma.$transaction(async () => {
      await Promise.all([
        this.prisma.user.update({
          where: {
            id: token.userId,
          },
          data: {
            isEmailVerified: true,
          },
        }),
        this.prisma.userAccountResetTokens.update({
          where: {
            id: verifyToken,
          },
          data: {
            isRedeemed: true,
          },
        }),
      ]);

      return true;
    });

    if (verifyTransaction) {
      return { message: 'Success' };
    } else {
      throw new InternalServerErrorException(
        'verification not done still have to verify again! ',
      );
    }
  }

  async triggerLoginOtp(
    requestVerificatioDto: RequestVerificatioDto,
  ): Promise<{ message: string }> {
    const { email } = requestVerificatioDto;

    if (!email) {
      throw new BadRequestException(
        'EMail is required for performing the operations',
      );
    }

    const existingUser = await this.prisma.user.findFirst({
      where: {
        email: email,
      },
      select: {
        id: true,
      },
    });

    if (existingUser) {
      const otp = (await this.RandomOTPGenerator()).otp;

      const otpGeneration = await this.prisma.$transaction(async () => {
        const updatePreviousPasswords =
          await this.prisma.userOneTimeAccess.updateMany({
            where: {
              userId: existingUser.id,
              isReedemed: false,
            },
            data: {
              isReedemed: true,
            },
          });

        const createNewPasword = await this.prisma.userOneTimeAccess.create({
          data: {
            randomOtp: otp,
            isReedemed: false,
            User: {
              connect: { id: existingUser.id },
            },
          },
        });

        if (updatePreviousPasswords && createNewPasword) {
          return true;
        }
      });

      if (otpGeneration) {
        this.awsEmailService.sendOneTimePasswordEmail(email, otp);
      } else {
        throw new InternalServerErrorException(
          'Email is not sent because of some issue , try again later',
        );
      }
    } else {
      const otp = (await this.RandomOTPGenerator()).otp;

      const otpGeneration = await this.prisma.$transaction(async () => {
        await this.prisma.user.create({
          data: {
            email: email,
          },
        });

        const userid = await this.prisma.user.findFirst({
          where: {
            email: email,
          },
          select: {
            id: true,
          },
        });

        const updatePreviousPasswords =
          await this.prisma.userOneTimeAccess.updateMany({
            where: {
              userId: userid?.id,
              isReedemed: false,
            },
            data: {
              isReedemed: true,
            },
          });

        const createNewPasword = await this.prisma.userOneTimeAccess.create({
          data: {
            randomOtp: otp,
            isReedemed: false,
            User: {
              connect: { id: userid?.id },
            },
          },
        });

        if (updatePreviousPasswords && createNewPasword && userid) {
          return true;
        }
      });

      if (otpGeneration) {
        this.awsEmailService.sendOneTimePasswordEmail(email, otp);
      } else {
        throw new InternalServerErrorException(
          'Email is not sent because of some issue , try again later',
        );
      }
    }
    return {
      message: `the otp has sent to the ${email} , please check the inbox`,
    };
  }

  private async RandomOTPGenerator(): Promise<{ otp: string }> {
    return { otp: Math.floor(100000 + Math.random() * 900000).toString() };
  }

  async loginOtpValidataion(
    loginOtpValidataionDto: LoginOtpValidataionDto,
  ): Promise<{
    accessToken: string | null;
    isAccountPendingVerification: boolean;
  }> {
    const { email, otp } = loginOtpValidataionDto;

    const user = await this.prisma.user.findFirst({
      where: { email },
      select: {
        id: true,
        isEmailVerified: true,
      },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }
    const otpUpdation = await this.prisma.$transaction(async () => {
      const getOtp = await this.prisma.userOneTimeAccess.findFirst({
        where: {
          userId: user.id,
          isReedemed: false,
        },
        select: {
          randomOtp: true,
          id: true,
        },
      });
      const updateOtp = await this.prisma.userOneTimeAccess.update({
        where: {
          id: getOtp?.id,
        },
        data: {
          isReedemed: true,
        },
      });
      return {
        getOtp,
        updateOtp
      };
    });

    if (!otpUpdation || otpUpdation.getOtp?.randomOtp !== otp) {
      throw new BadRequestException('The OTP is invalid or expired');
    }

    const token = await this.tokenService.createToken(user.id);
    return {
      accessToken: token.accessToken,
      isAccountPendingVerification: !user.isEmailVerified,
    };
  }
}
