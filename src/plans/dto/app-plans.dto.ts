import { Type } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  Min,
  IsOptional,
  isString,
  isNotEmpty,
  IsBoolean,
  IsInt,
} from 'class-validator';

export class CreatePlansDto {
  @IsString({ message: 'projectId shhould be string' })
  @IsNotEmpty({ message: 'projectId should not be empty' })
  projectId!: string;

  @IsString({ message: 'planName shhould be string' })
  @IsNotEmpty({ message: 'planName should not be empty' })
  planName!: string;

  @IsString({ message: 'description shhould be string' })
  @IsOptional()
  description?: string;

  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Price must be a valid number with up to 2 decimal places' },
  )
  @IsPositive({ message: 'Price must be a positive number' })
  @Min(0.01, { message: 'Price must be at least 0.01' })
  price!: number;

  @IsString({ message: 'currency should be string' })
  @IsNotEmpty({ message: 'currency should not be empty' })
  currency!: string;

  @Type(() => Number)
  @IsInt({ message: 'trial must be an integer' })
  @Min(1, { message: 'trial number must be at least 1' })
  trial!: number;

  @IsBoolean({ message: 'isGlobal should be a boolean' })
  isGlobal: boolean;

  @IsString({ message: 'targetCountry should be string' })
  @IsNotEmpty({ message: 'targetCountry should not be empty' })
  targetCountry?: string;
}

export class DeletePlansDto {
  @IsString({ message: 'planId shhould be string' })
  @IsNotEmpty({ message: 'planId should not be empty' })
  planId!: string;
}

export class FetchPlansDto {
  @IsString({ message: 'Project id should be string' })
  @IsNotEmpty({ message: 'Project id should not be empty' })
  projectId!: string;
}
export class FetchCountryPlansDto {
  @IsString({ message: 'Project id should be string' })
  @IsNotEmpty({ message: 'Project id should not be empty' })
  projectId!: string;

  @IsString({ message: 'targetCountry should be string' })
  @IsNotEmpty({ message: 'targetCountry should not be empty' })
  targetCountry: string;
}

export class UpdatePrevPlanDto {
  @IsString({ message: 'planId shhould be string' })
  @IsNotEmpty({ message: 'planId should not be empty' })
  planId!: string;

  @IsString({ message: 'planName shhould be string' })
  @IsOptional({ message: 'planName should not be empty' })
  planName?: string;

  @IsString({ message: 'description shhould be string' })
  @IsOptional()
  description?: string;

  @IsPositive({ message: 'Price must be a positive number' })
  @Min(0.01, { message: 'Price must be at least 0.01' })
  price?: number;

  @IsString({ message: 'currency shhould be string' })
  @IsOptional({ message: 'currency should not be empty' })
  currency?: string;

  @IsPositive({ message: 'trial must be a positive number' })
  @IsOptional({ message: 'trial should not be empty' })
  trial?: number;

  @IsBoolean({ message: 'isGlobal should be a boolean' })
  isGlobal?: boolean;

  @IsString({ message: 'targetCountry should be string' })
  @IsNotEmpty({ message: 'targetCountry should not be empty' })
  targetCountry?: string;
}
