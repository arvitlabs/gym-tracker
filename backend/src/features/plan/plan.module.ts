import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../infrastructure/database/database.module';
import { AccountModule } from '../account/account.module';
import { ActivePlanController } from './active-plan.controller';
import { ActivePlanService } from './active-plan.service';
import { ExerciseProgressionService } from './exercise-progression.service';
import { ActivePlanRepository } from './persistence/active-plan.repository';
import { ExerciseProgressionRepository } from './persistence/exercise-progression.repository';

@Module({
  imports: [DatabaseModule, AccountModule],
  controllers: [ActivePlanController],
  providers: [
    ActivePlanService,
    ActivePlanRepository,
    ExerciseProgressionService,
    ExerciseProgressionRepository,
  ],
})
export class PlanModule {}
