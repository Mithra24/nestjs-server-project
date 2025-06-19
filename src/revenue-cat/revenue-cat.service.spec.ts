import { Test, TestingModule } from '@nestjs/testing';
import { RevenueCatService } from './revenue-cat.service';

describe('RevenueCatService', () => {
  let service: RevenueCatService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [RevenueCatService],
    }).compile();

    service = module.get<RevenueCatService>(RevenueCatService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
