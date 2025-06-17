import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateProjectsDto } from './dto/app-projects.dto';

@Injectable()
export class AppProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  async createProjects(createProjectsDto: CreateProjectsDto) {}
}
