import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class CreateRevenueCatDto {
  @IsString({ message: 'revenuecatuserid is should be string' })
  @IsNotEmpty({ message: 'revenuecat user id should not be empty' })
  revenueCatUserId!: string;

  @IsBoolean({ message: 'carriesSubscription should be boolean' })
  @IsNotEmpty({ message: 'carriesSubscription should not be empty' })
  carriesSubscription!: boolean;
}

export class DeleteRevenueCatDto {
  @IsString({ message: 'revenuecatuserid is should be string' })
  @IsNotEmpty({ message: 'revenuecat user id should not be empty' })
  revenueCatId!: string;
}

export class ListOfProjectsDto {
  @IsString({ message: 'revenuecatuserid is should be string' })
  @IsNotEmpty({ message: 'revenuecat user id should not be empty' })
  starting_after!: string;

  @Type(() => Number)
  @IsInt({ message: 'limit must be an integer' })
  @Min(1, { message: 'limit number must be at least 1' })
  @Max(65535, { message: 'limit number must be at most 65535' })
  limit: number;
}

export class GetSubscriptionIdDto {
  @IsString({ message: 'appbunndleid should be string' })
  @IsNotEmpty({ message: 'appbunndleid should not be empty' })
  appBundleId: string;
}
