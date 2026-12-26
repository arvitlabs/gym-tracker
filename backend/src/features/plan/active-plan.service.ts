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

  async getWeek(userId: string) {
    const plan = await this.plans.active(userId);
    if (!plan) throw new NotFoundException('No active plan.');
    const progress = await this.plans.progress(userId, plan.template.location);
    const byPart = new Map(
      progress.map((p) => [p.stage.track.musclePartId, p]),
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
        const items = section.items.map((item) => {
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
          return {
            id: item.id,
            exercise,
            dose: stage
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
                  position: stage.position,
                  restSec: stage.restSec,
                  effort: stage.effortNote,
                  notes: stage.notes,
                }
              : null,
          };
        });
        return { name: section.name, items };
      });
      return {
        id: day.id,
        position: day.position,
        weekday: day.weekday,
        focus: day.focus,
        sections,
      };
    });
    return { planId: plan.id, version: plan.version, days };
  }
}
