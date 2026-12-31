import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../infrastructure/database/database.module';
import { AccountModule } from '../account/account.module';
import { WorkoutRepository } from './persistence/workout.repository';
import { WorkoutHistoryRepository } from './persistence/workout-history.repository';
import { WorkoutController } from './workout.controller';
import { WorkoutProgressRepository } from './persistence/workout-progress.repository';
import { WorkoutProgressService } from './workout-progress.service';
import { WorkoutHistoryService } from './workout-history.service';
import { WorkoutService } from './workout.service';

@Module({
  imports: [DatabaseModule, AccountModule],
  controllers: [WorkoutController],
  providers: [
    WorkoutService,
    WorkoutRepository,
    WorkoutHistoryService,
    WorkoutHistoryRepository,
    WorkoutProgressService,
    WorkoutProgressRepository,
  ],
})
export class WorkoutModule {}
