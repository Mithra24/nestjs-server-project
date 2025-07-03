import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Post,
  Req,
} from '@nestjs/common';
import { AppProjectsService } from './app-projects.service';
import {
  CreateProjectsDto,
  DeleteProjectsDto,
  UpdateProjectsDto,
} from './dto/app-projects.dto';
import { UserIdService } from 'src/auth/core/user-id.services';
import { Request } from 'express';

@Controller('projects')
export class AppProjectsController {
  constructor(
    private readonly appProjectsService: AppProjectsService,
    private readonly userIdService: UserIdService,
  ) {}

  @Post('create')
  async createProjects(
    @Req() req: Request,
    @Body() createProjectsDto: CreateProjectsDto,
  ) {
    const userId = await this.userIdService.extractUserId(req);

    if (userId) {
      return this.appProjectsService.createProjects(createProjectsDto, userId);
    } else {
      throw new BadRequestException('Invalid Authorization');
    }
  }

  @Delete('delete')
  async deleteProjects(
    @Req() req: Request,
    @Body() deleteProjectsDto: DeleteProjectsDto,
  ) {
    const userId = await this.userIdService.extractUserId(req);
    if (userId) {
      return this.appProjectsService.deleteProjects(deleteProjectsDto, userId);
    } else {
      throw new BadRequestException('something went wrong');
    }
  }

  @Get('fetch')
  async fetchProjects() {
    return this.appProjectsService.fetchProjects();
  }

  @Post('update')
  async updateProjects(
    @Req() req: Request,
    @Body() updateProjectsDto: UpdateProjectsDto,
  ) {
    const userId = await this.userIdService.extractUserId(req);
    if (userId) {
      return this.appProjectsService.updateProjectDetails(
        updateProjectsDto,
        userId,
      );
    } else {
      throw new BadRequestException('something went wrong');
    }
  }
}
