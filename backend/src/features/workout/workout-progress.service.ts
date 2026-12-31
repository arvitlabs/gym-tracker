import { Injectable } from '@nestjs/common';
import type { WorkoutProgressView } from './dto/workout-progress.dto';
import { progressPeriods, startOfDay } from './helpers/progress-periods';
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
    const [counted, current, last, finishedToday] = await Promise.all([
      this.progress.countedDays(userId, from, tomorrow),
      this.progress.currentTrainingDays(userId),
      this.progress.trainingDaysBefore(userId, startOfDay(week, timeZone)),
      this.progress.finished(
        userId,
        startOfDay(today, timeZone),
        startOfDay(tomorrow, timeZone),
      ),
    ]);
    return {
      days: [...new Set(counted.map(({ day }) => day))],
      weekTarget: current,
      monthTarget: current && current * 4,
      lastWeekTarget: last,
      finishedToday,
      doneThisWeek: [
        ...new Set(
          counted
            .filter(({ day }) => day >= week)
            .map(({ sourceDayId }) => sourceDayId),
        ),
      ],
    };
  }
}
