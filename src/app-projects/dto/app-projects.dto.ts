import { IsNotEmpty, IsString } from 'class-validator';

export class CreateProjectsDto {
  @IsString({ message: 'Name must be a string' })
  @IsNotEmpty({ message: 'Name is required' })
  name!: string;

  @IsString({ message: 'Description must be a string' })
  @IsNotEmpty({ message: 'Description is required' })
  bundleId!: string;
}
