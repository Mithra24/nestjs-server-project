import { Module } from '@nestjs/common';
import { RevenueCatController } from './revenue-cat.controller';
import { RevenueCatService } from './revenue-cat.service';

@Module({
  controllers: [RevenueCatController],
  providers: [RevenueCatService]
})
export class RevenueCatModule {}
