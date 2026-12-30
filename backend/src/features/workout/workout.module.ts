import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../infrastructure/database/database.module';
import { AccountModule } from '../account/account.module';
import { WorkoutRepository } from './persistence/workout.repository';
import { WorkoutController } from './workout.controller';
import { WorkoutService } from './workout.service';

@Module({
  imports: [DatabaseModule, AccountModule],
  controllers: [WorkoutController],
  providers: [WorkoutService, WorkoutRepository],
})
export class WorkoutModule {}
