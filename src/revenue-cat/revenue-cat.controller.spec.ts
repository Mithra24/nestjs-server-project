import { Test, TestingModule } from '@nestjs/testing';
import { RevenueCatController } from './revenue-cat.controller';

describe('RevenueCatController', () => {
  let controller: RevenueCatController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RevenueCatController],
    }).compile();

    controller = module.get<RevenueCatController>(RevenueCatController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
