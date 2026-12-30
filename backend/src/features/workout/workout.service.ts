import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import type { UploadWorkoutDto } from './dto/upload-workout.dto';
import { activityError, payloadHash } from './helpers/workout-rules';
import { WorkoutRepository } from './persistence/workout.repository';

@Injectable()
export class WorkoutService {
  constructor(private readonly workouts: WorkoutRepository) {}

  async upload(userId: string, workout: UploadWorkoutDto) {
    const reason = activityError(workout);
    if (reason) throw new BadRequestException(reason);
    const result = await this.workouts.ingest(
      userId,
      workout,
      payloadHash(workout),
    );
    if (result === 'invalid')
      throw new BadRequestException(
        'This workout does not match your plan or exercise targets.',
      );
    if (result === 'conflict')
      throw new ConflictException(
        'A different version of this workout is already saved.',
      );
    return result;
  }
}
