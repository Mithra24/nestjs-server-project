import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import {
  CreateProjectsDto,
  DeleteProjectsDto,
  UpdateProjectsDto,
} from './dto/app-projects.dto';
import cuid from 'cuid';

@Injectable()
export class AppProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  async createProjects(
    createProjectsDto: CreateProjectsDto,
    userId: string,
  ): Promise<{
    message: 'success' | 'failture';
  }> {
    const { appName, bundleId , revenuecatProjectId} = createProjectsDto;

    if (!appName || !bundleId || !revenuecatProjectId) {
      throw new BadRequestException('AppName,revenuecatProjectId and BundleId are required');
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
        revenueCatProjectId:revenuecatProjectId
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

    const transaction = await this.prisma.$transaction(async () => {
      const [project, plans] = await Promise.all([
        this.prisma.projects.update({
          where: {
            id: id,
            isDelete: false,
          },
          data: {
            isDelete: true,
            updatedAt: new Date(),
            updatedBy: userId,
          },
        }),
        this.prisma.appPlans.updateMany({
          where: {
            projectId: id,
            isActive: true,
          },
          data: {
            isActive: false,
            updatedAt: new Date(),
            updatedBy: userId,
          },
        }),
      ]);

      return true;
    });

    if (transaction) {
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

  async updateProjectDetails(
    updateProjectsDto: UpdateProjectsDto,
    userId: string,
  ): Promise<{
    message: 'Updated Successfully!';
  }> {
    const { projectId, appName, bundleId } = updateProjectsDto;

    const existingData = await this.prisma.projects.findFirst({
      where: {
        id: projectId,
        isDelete: false,
      },
      select: {
        appName: true,
        bundleId: true,
      },
    });

    if (!existingData) {
      throw new BadRequestException('project id does not exists ');
    }

    const newProjectId = cuid();

    await this.prisma.$transaction(async () => {
      await Promise.all([
        this.prisma.projects.update({
          where: {
            id: projectId,
            isDelete: false,
          },
          data: {
            isDelete: true,
            updatedAt: new Date(),
            updatedBy: userId,
          },
        }),
        this.prisma.projects.create({
          data: {
            id: newProjectId,
            appName: appName ? appName : existingData.appName,
            bundleId: bundleId ? bundleId : existingData.bundleId,
            isDelete: false,
            createdBy: userId,
          },
        }),

        await this.prisma.appPlans.updateMany({
          where: {
            isActive: true,
            projectId: projectId,
          },
          data: {
            projectId: newProjectId,
            updatedAt: new Date(),
            updatedBy: userId,
          },
        }),
      ]);
    });

    return {
      message: 'Updated Successfully!',
    };
  }
}
