import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateProjectsDto {
  @IsString({ message: 'appName must be a string' })
  @IsNotEmpty({ message: 'appName is required' })
  appName!: string;

  @IsString({ message: 'Description must be a string' })
  @IsNotEmpty({ message: 'Description is required' })
  bundleId!: string;
}

export class DeleteProjectsDto{
  @IsString({ message: 'id must be a string' })
  @IsNotEmpty({message: 'id should be not be empty'})
  id!: string;
}


export class UpdateProjectsDto{
  @IsString({message: 'project id should be a string'})
  @IsNotEmpty({message: 'project id should be not be empty'})
  projectId!:string;

  @IsString({ message: 'projectName shhould be string' })
  @IsOptional({ message: 'projectName should not be empty' })
  appName?: string;

  @IsString({ message: 'bundleId shhould be string' })
  @IsOptional({ message: 'bundleId should not be empty' })
  bundleId?: string;
}