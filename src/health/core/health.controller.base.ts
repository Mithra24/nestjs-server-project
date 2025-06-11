import { Get, HttpStatus, Res } from '@nestjs/common';
import { Response } from 'express';
import { HealthService } from '../health.service';

export class HealthControllerBase {
  constructor(protected readonly healthService: HealthService) {}

  @Get('live')
  healthLive(@Res() response: Response): Response<void> {
    return response.status(HttpStatus.NO_CONTENT).send();
  }

  @Get('ready')
  async healthReady(@Res() response: Response): Promise<Response<void>> {
    const dbConnection = await this.healthService.isDbReady();
    if (!dbConnection) {
      return response.status(HttpStatus.NOT_FOUND).send();
    }
    return response.status(HttpStatus.NO_CONTENT).send();
  }

  @Get('timesync')
  getCurrentUTCTime(@Res() response: Response): Response<{ utcTime: string }> {
    const utcTime = new Date().toISOString();
    return response.status(HttpStatus.OK).json({ utcTime });
  }

  @Get('ping')
  getApplicationPing(@Res() response: Response): Response<{ message: string }> {
    return response.status(HttpStatus.OK).json({ message: 'pong' });
  }
}
