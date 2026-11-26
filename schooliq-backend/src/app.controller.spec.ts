import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('root', () => {
    it('should return service metadata with online status', () => {
      const res = appController.getRoot();
      expect(res.status).toBe('online');
      expect(res.service).toBe('SchoolIQ Enterprise SaaS Backend API');
    });

    it('should return health check ok', () => {
      const res = appController.getHealth();
      expect(res.status).toBe('ok');
      expect(typeof res.uptime).toBe('number');
    });
  });
});
