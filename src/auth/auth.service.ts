import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthLoginCreateDto } from './dto/auth.dto';
import { hash as bcryptHash, compare as bcryptCompare } from 'bcrypt';
import { PrismaService } from 'src/prisma/prisma.service';
import { TokenService } from './core/token.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tokenService: TokenService,
  ) {}
  async login(authLoginCreateDto: AuthLoginCreateDto): Promise<{
    accessToken: string | null;
    isAccountCreated?: boolean;
    isPasswordCreated?: boolean;
  }> {
    const { email, password } = authLoginCreateDto;

    if (!email || !password) {
      throw new BadRequestException('Username and password are required');
    }

    const userData = await this.prisma.userCredential.findFirst({
      where: {
        isActive: true,
        User: {
          email: email,
        },
      },
      select: {
        id: true,
        password: true,
      },
    });

    if (!userData) {
      return { accessToken: null, isAccountCreated: false };
    }

    if (!userData.password) {
      return {
        accessToken: null,
        isAccountCreated: true,
        isPasswordCreated: false,
      };
    }

    const isValidPassword = await bcryptCompare(password, userData?.password);

    if (!isValidPassword) {
      throw new UnauthorizedException('Invalid credentials');
    } else {
      const token = await this.tokenService.createToken(userData.id);
      return {
        accessToken: token.accessToken,
      };
    }
  }

  async createAccount(authLoginCreateDto: AuthLoginCreateDto): Promise<{
    message: string;
    accessToken: string;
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
        isAccountCreated: false,
      };
    }else{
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
      };
    }
  }
}
