import { FirstPlanController } from './features/onboarding/first-plan.controller';
import { FirstPlanRepository } from './features/onboarding/persistence/first-plan.repository';
import { AccountModule } from './features/account/account.module';
import { WorkoutModule } from './features/workout/workout.module';
import { PlanModule } from './features/plan/plan.module';
import { ProfileModule } from './features/profile/profile.module';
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
    PlanModule,
    ProfileModule,
  ],
  providers: [FirstPlanRepository],
  controllers: [HealthController, FirstPlanController],
})
export class AppModule {}
