import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';
import { CbdbModule } from '../db/cbdb.module';
import { DeploymentConfig } from '../config/deployment.config';

@Module({
  imports: [CbdbModule],
  controllers: [HealthController],
  providers: [HealthService, DeploymentConfig],
  exports: [HealthService]
})
export class HealthModule {}
