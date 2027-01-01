import { ResetPlanDto } from './dto/reset-plan.dto';
import { ReorderItemsDto } from './dto/reorder-items.dto';
import { SwapDaysDto } from './dto/swap-days.dto';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ActivePlanRepository } from './persistence/active-plan.repository';

@Injectable()
export class ActivePlanService {
  constructor(private readonly plans: ActivePlanRepository) {}
  async swap(userId: string, request: SwapDaysDto) {
    if (request.from === request.to || request.dayId === request.targetDayId)
      throw new BadRequestException('Choose two different days.');
    const result = await this.plans.swap(userId, request);
    if (result === 'missing') throw new NotFoundException('Plan not found.');
    if (result === 'conflict')
      throw new ConflictException(
        'Your schedule changed. Reload your week and try again.',
      );
    return { version: request.version + 1 };
  }

  async reset(userId: string, request: ResetPlanDto) {
    const result = await this.plans.reset(userId, request);
    if (result === 'missing') throw new NotFoundException('Plan not found.');
    if (result === 'conflict')
      throw new ConflictException('Your plan changed. Reload and try again.');
    return { reset: true };
  }

  async reorder(userId: string, request: ReorderItemsDto) {
    const result = await this.plans.reorder(userId, request);
    if (result === 'missing') throw new NotFoundException('Plan not found.');
    if (result === 'conflict')
      throw new ConflictException(
        'Your plan changed. Reload your week and try again.',
      );
    return { version: request.version + 1 };
  }

  async getExercise(userId: string, itemId: string) {
    const week = await this.getWeek(userId);
    for (const day of week.days) {
      for (const section of day.sections) {
        const item = section.items.find((entry) => entry.id === itemId);
        if (item && 'exercise' in item)
          return { ...item, focus: day.focus, section: section.name };
      }
    }
    throw new NotFoundException('Exercise not found in your active plan.');
  }

  async getWeek(userId: string) {
    const plan = await this.plans.active(userId);
    if (!plan) throw new NotFoundException('No active plan.');
    const progress = await this.plans.progress(userId, plan.template.location);
    const byPart = new Map(
      progress.map((p) => [p.stage.track.musclePartId, p]),
    );
    const targets = new Map(
      (await this.plans.exerciseTargets(userId)).map((entry) => [
        entry.exerciseId,
        entry.currentStage,
      ]),
    );
    const orders = new Map(
      plan.itemOrders.map((item) => [item.itemId, item.position]),
    );
    const days = plan.days.map((day) => {
      if (
        !day.templateDay ||
        day.templateDay.templateId !== plan.templateId ||
        !day.weekday
      )
        throw new ConflictException(
          'This workout has no scheduled template day.',
        );
      const sections = day.templateDay.sections.map((section) => {
        const movements = section.items.filter((item) => item.type !== 'CUE');
        if (movements.every((item) => orders.has(item.id))) {
          movements.sort((a, b) => orders.get(a.id)! - orders.get(b.id)!);
        }
        let movement = 0;
        const items = section.items.map((original) => {
          const item =
            original.type === 'CUE' ? original : movements[movement++];
          if (item.type === 'CUE') return { id: item.id, cue: item.cueText };
          const state = item.musclePartId
            ? byPart.get(item.musclePartId)
            : undefined;
          const stage = state?.stage;
          const exercise = stage?.exercise ?? item.exercise;
          if (!exercise)
            throw new ConflictException(
              'An exercise is missing from your plan.',
            );
          const selectedTarget = targets.get(exercise.id);
          const targetSets = selectedTarget
            ? (selectedTarget.targetRows.length
                ? selectedTarget.targetRows
                : Array.from({ length: selectedTarget.targetSets }, () => ({
                    reps: selectedTarget.targetReps,
                    weightKg: selectedTarget.targetWeightKg,
                  }))
              ).map((set) => ({
                reps: set.reps,
                weightKg: set.weightKg?.toString() ?? null,
              }))
            : null;
          return {
            id: item.id,
            targetId: selectedTarget?.id ?? null,
            exercise: {
              id: exercise.id,
              name: exercise.name,
              targetType: exercise.targetType,
              instructions: exercise.instructions,
              commonMistakes: exercise.commonMistakes,
              media: exercise.media,
              targets: exercise.muscleParts.map((target) => ({
                role: target.role,
                muscle: target.musclePart.muscle.name,
                part: target.musclePart.name,
              })),
            },
            dose: targetSets
              ? { targetSets }
              : stage
                ? {
                    sets: stage.sets,
                    repMin: stage.repMin,
                    repMax: stage.repMax,
                    timeSec: stage.timeSec,
                    weightKg: state?.workingWeightKg?.toString(),
                  }
                : item.dose,
            stage: stage
              ? {
                  id: stage.id,
                  position: stage.position,
                  restSec: stage.restSec,
                  effort: stage.effortNote,
                  notes: stage.notes,
                }
              : null,
          };
        });
        return { id: section.id, name: section.name, items };
      });
      return {
        id: day.id,
        position: day.position,
        weekday: day.weekday,
        focus: day.focus,
        sections,
      };
    });
    return {
      planId: plan.id,
      version: plan.version,
      location: plan.template.location,
      days,
    };
  }
}
