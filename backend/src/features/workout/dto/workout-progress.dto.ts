import { IsISO8601, IsTimeZone, Matches } from 'class-validator';

export class WorkoutProgressQuery {
  /** The calendar date where the user is now. */
  @Matches(/^\d{4}-\d{2}-\d{2}$/) @IsISO8601({ strict: true }) today: string;
  @IsTimeZone() timeZone: string;
}

export type WorkoutProgressView = {
  // Dates that count as a workout day, from last week or the month start on.
  days: string[];
  // Null when no plan was active for that period.
  weekTarget: number | null;
  monthTarget: number | null;
  lastWeekTarget: number | null;
  finishedToday: { id: string; sourceDayId: string }[];
  // Plan days whose workout counted as a workout day since Monday.
  doneThisWeek: string[];
};
