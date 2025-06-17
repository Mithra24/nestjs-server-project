import { IsNotEmpty, IsString } from 'class-validator';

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
