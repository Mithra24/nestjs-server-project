import {
  Injectable,
  Logger,
  OnApplicationShutdown,
  OnModuleInit,
} from "@nestjs/common";
import { PrismaClient } from "generated/prisma";

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnApplicationShutdown
{
  private readonly logger = new Logger(PrismaService.name);

  async onModuleInit(): Promise<void> {
    await this.$connect();
    this.logger.log("⚙️ DB connection established");
  }

  async onApplicationShutdown(signal: string): Promise<void> {
    await this.$disconnect();
    this.logger.log(`✅ DB connection closed on ${signal}`);
  }
}
