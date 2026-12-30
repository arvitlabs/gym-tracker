import { Injectable } from '@nestjs/common';
import type { WorkoutProgressView } from './dto/workout-progress.dto';
import { progressPeriods } from './helpers/progress-periods';
import { WorkoutProgressRepository } from './persistence/workout-progress.repository';

@Injectable()
export class WorkoutProgressService {
  constructor(private readonly progress: WorkoutProgressRepository) {}

  async read(
    userId: string,
    today: string,
    timeZone: string,
  ): Promise<WorkoutProgressView> {
    const { week, from, tomorrow } = progressPeriods(today);
    const [days, current, last, finishedToday] = await Promise.all([
      this.progress.days(userId, from, tomorrow),
      this.progress.trainingDays(userId, tomorrow, timeZone),
      this.progress.trainingDays(userId, week, timeZone),
      this.progress.finished(userId, today, tomorrow, timeZone),
    ]);
    return {
      days,
      weekTarget: current,
      monthTarget: current && current * 4,
      lastWeekTarget: last,
      finishedToday,
    };
  }
}
