import { IsBoolean, IsNotEmpty, IsString } from "class-validator";


export class CreateRevenueCatDto{
    @IsString({message: 'revenuecatuserid is should be string'})
    @IsNotEmpty({message: 'revenuecat user id should not be empty'})
    revenueCatUserId!: string;

    @IsBoolean({message:'carriesSubscription should be boolean'})
    @IsNotEmpty({message: 'carriesSubscription should not be empty'})
    carriesSubscription!:boolean;

    
}

export class DeleteRevenueCatDto{
    @IsString({message: 'revenuecatuserid is should be string'})
    @IsNotEmpty({message: 'revenuecat user id should not be empty'})
    revenueCatId!: string;
}