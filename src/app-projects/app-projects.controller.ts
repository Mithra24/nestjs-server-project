import { Body, Controller, Post } from '@nestjs/common';
import { AppProjectsService } from './app-projects.service';
import { CreateProjectsDto } from './dto/app-projects.dto';

@Controller('projects')
export class AppProjectsController {
  constructor(private readonly appProjectsService: AppProjectsService) {}

  @Post('create')
  async createProjects(@Body() createProjectsDto:CreateProjectsDto) {
    return this.appProjectsService.createProjects(createProjectsDto)
  }
}
