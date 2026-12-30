import type { ExerciseProgressionView } from './dto/exercise-progression-response.dto';
import { randomUUID } from 'node:crypto';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ExerciseProgressionRepository } from './persistence/exercise-progression.repository';
import type {
  AdvanceExerciseDto,
  SaveProgressionDto,
} from './dto/exercise-progression.dto';

function moveOn(rule: unknown) {
  const value = rule as {
    type?: string;
    consecutiveSessions?: number;
    minWeeksAtStage?: number;
  } | null;
  return value?.type === 'TOP_OF_RANGE' &&
    value.consecutiveSessions &&
    value.minWeeksAtStage
    ? { sessions: value.consecutiveSessions, weeks: value.minWeeksAtStage }
    : null;
}

@Injectable()
export class ExerciseProgressionService {
  constructor(private readonly progression: ExerciseProgressionRepository) {}

  async read(userId: string, itemId: string): Promise<ExerciseProgressionView> {
    const context = await this.progression.context(userId, itemId);
    if (!context)
      throw new NotFoundException('Exercise not found in your active plan.');
    const saved = await this.progression.saved(userId, context.exercise.id);
    const targets =
      saved?.stages.map((stage) => ({
        id: stage.id,
        sessionsToStay: stage.sessionsToStay,
        sessions: stage._count.credits,
        sets: stage.targetRows.length
          ? stage.targetRows.map((set) => ({
              reps: set.reps,
              weightKg: set.weightKg?.toNumber() ?? null,
            }))
          : Array.from({ length: stage.targetSets }, () => ({
              reps: stage.targetReps,
              weightKg: stage.targetWeightKg?.toNumber() ?? null,
            })),
      })) ?? [];
    if (!targets.length)
      targets.push({
        id: randomUUID(),
        sessionsToStay: 4,
        sessions: 0,
        sets: Array.from({ length: context.defaultSets }, () => ({
          reps: context.defaultReps,
          weightKg: null,
        })),
      });
    return {
      exerciseId: context.exercise.id,
      name: context.exercise.name,
      targetType: context.exercise.targetType ?? 'DONE_ONLY',
      defaults: { sets: context.defaultSets, reps: context.defaultReps },
      version: saved?.version ?? 0,
      currentTargetId: saved?.currentStageId ?? targets[0].id,
      targets,
      track: context.track
        ? {
            id: context.track.id,
            muscle: context.track.musclePart.name,
            position: context.position,
            stages: context.track.stages.map((stage) => ({
              position: stage.position,
              name: stage.exercise.name,
              exerciseId: stage.exercise.id,
              sets: stage.sets,
              repMin: stage.repMin,
              repMax: stage.repMax,
              timeSec: stage.timeSec,
              restSec: stage.restSec,
              effort: stage.effortNote,
              notes: stage.notes,
              moveOn: moveOn(stage.moveOnRule),
            })),
          }
        : null,
    };
  }

  private check(result: string) {
    if (result === 'missing')
      throw new NotFoundException('Exercise not found in your active plan.');
    if (result === 'invalid')
      throw new BadRequestException('Choose valid exercise targets.');
    if (result === 'conflict')
      throw new ConflictException(
        'Your exercise changed. Reload and review the latest targets.',
      );
    return { saved: true };
  }

  async save(userId: string, itemId: string, request: SaveProgressionDto) {
    return this.check(await this.progression.save(userId, itemId, request));
  }

  async advance(userId: string, itemId: string, request: AdvanceExerciseDto) {
    return this.check(await this.progression.advance(userId, itemId, request));
  }
}
