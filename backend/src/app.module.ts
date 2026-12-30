import { ExerciseProgressionService } from './features/plan/exercise-progression.service';
import { ExerciseProgressionRepository } from './features/plan/persistence/exercise-progression.repository';
import { ActivePlanController } from './features/plan/active-plan.controller';
import { ActivePlanService } from './features/plan/active-plan.service';
import { ActivePlanRepository } from './features/plan/persistence/active-plan.repository';
import { FirstPlanController } from './features/onboarding/first-plan.controller';
import { FirstPlanRepository } from './features/onboarding/persistence/first-plan.repository';
import { AccountModule } from './features/account/account.module';
import { WorkoutModule } from './features/workout/workout.module';
import { DatabaseModule } from './infrastructure/database/database.module';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthController } from './health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DatabaseModule,
    AccountModule,
    WorkoutModule,
  ],
  providers: [
    FirstPlanRepository,
    ActivePlanRepository,
    ActivePlanService,
    ExerciseProgressionRepository,
    ExerciseProgressionService,
  ],
  controllers: [HealthController, FirstPlanController, ActivePlanController],
})
export class AppModule {}
