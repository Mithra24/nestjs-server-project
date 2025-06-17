import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateProjectsDto, DeleteProjectsDto } from './dto/app-projects.dto';

@Injectable()
export class AppProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  async createProjects(
    createProjectsDto: CreateProjectsDto,
    userId: string,
  ): Promise<{
    message: 'success' | 'failture';
  }> {
    const { appName, bundleId } = createProjectsDto;

    if (!appName || !bundleId) {
      throw new BadRequestException('AppName and BundleId are required');
    }

    const allProject = await this.prisma.projects.findMany({
      where: {
        isDelete: false,
        OR: [{ appName: appName }, { bundleId: bundleId }],
      },
      select: {
        id: true,
      },
    });

    if (allProject && allProject.length > 0) {
      throw new ConflictException('projectname or bundleId already exists');
    }

    const userData = await this.prisma.projects.create({
      data: {
        appName: appName,
        bundleId: bundleId,
        createdBy: userId,
      },
    });

    if (userData) {
      return {
        message: 'success',
      };
    } else {
      throw new InternalServerErrorException('Something went wrong');
    }
  }

  async deleteProjects(
    deleteProjectsDto: DeleteProjectsDto,
    userId: string,
  ): Promise<{
    message: string;
  }> {
    const { id } = deleteProjectsDto;

    if (!id) {
      throw new BadRequestException('the project id is required');
    }

    const existingData = await this.prisma.projects.findFirst({
      where: {
        id: id,
      },
      select: {
        id: true,
      },
    });

    if (!existingData || !existingData?.id) {
      throw new BadRequestException('Invalid project id');
    }

    const project = await this.prisma.projects.update({
      where: {
        id: id,
        isDelete: false,
      },
      data: {
        isDelete: true,
        updatedAt: new Date(),
        updatedBy: userId, // Assuming updatedBy is part of DeleteProjectsDto
      },
    });

    if (project) {
      return {
        message: ' the project is deleted ',
      };
    } else {
      throw new InternalServerErrorException('Something went wrong');
    }
  }

  async fetchProjects(): Promise<{
    projects: {
      id: string;
      name: string;
      bundleId: string;
    }[];
  }> {
    const activeProjects = await this.prisma.projects.findMany({
      where: {
        isDelete: false,
      },
      select: {
        id: true,
        appName: true,
        bundleId: true,
      },
    });

    const response = activeProjects.map((project) => ({
      id: project.id,
      name: project.appName,
      bundleId: project.bundleId,
    }));

    return { projects: response };
  }
}
