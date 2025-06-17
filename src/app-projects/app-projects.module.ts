import { Module } from '@nestjs/common';
import { AppProjectsController } from './app-projects.controller';
import { AppProjectsService } from './app-projects.service';

@Module({
  controllers: [AppProjectsController],
  providers: [AppProjectsService]
})
export class AppProjectsModule {}
