import {
  InternalServerErrorException,
  ValidationPipe,
  NestApplicationOptions,
} from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { config as dotEnvConfig } from 'dotenv';
import { GlobalAuthGuard } from './auth/core/global-auth.guard';
import { ConfigService } from '@nestjs/config';
import { max } from 'class-validator';

// Load environment variables from .env file
dotEnvConfig();

async function main() {
  let nestOptions: NestApplicationOptions = {};

  const app = await NestFactory.create(AppModule, nestOptions);

  const configService = app.get(ConfigService);

  let port: number;

  const portValue = configService.get<string>('PORT');

  if (!portValue) {
    throw new InternalServerErrorException(
      'PORT is not defined in environment variables',
    );
  } else {
    port = Number(portValue);
  }

  // Setting up the global API prefix
  app.setGlobalPrefix('api');

  // Apply the Global Guard
  app.useGlobalGuards(app.get(GlobalAuthGuard));

  // Cors configuration
  app.enableCors({
    origin: '*',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    allowedHeaders: 'Content-Type, Accept',
    credentials: true,
    maxAge: 3600,
  });

  // Using ValidationPipe globally for auto-validation
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidUnknownValues: false,
    }),
  );

  // Enables graceful shutdown hooks globally
  app.enableShutdownHooks();

  void app.listen(port);

  return app;
}

module.exports = main();
