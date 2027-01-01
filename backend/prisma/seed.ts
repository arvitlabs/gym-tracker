import { strict as assert } from 'node:assert';
import { PrismaPg } from '@prisma/adapter-pg';
import {
  Equipment,
  ExerciseKind,
  MediaFormat,
  MediaPurpose,
  PlanItemType,
  Prisma,
  PrismaClient,
  TargetType,
  Weekday,
} from '../src/generated/prisma/client';
import library from '../../docs/app-plan/epic-3/data/seeds/v1-r2-2026-12-25/gym-library/gym-library-seed-v1.json';
import { media } from '../../docs/app-plan/epic-3/data/seeds/exercise-media/exercise-media-v1.json';
import plan from '../../docs/app-plan/epic-3/data/seeds/v1-r2-2026-12-25/plan-5day/plan-5day-seed-v1.json';

const template = plan.planTemplates.find((t) => t.id === 'PLAN_5DAY')!;
const days = plan.planDays.filter((d) => d.templateId === template.id);
const {
  muscles,
  muscleParts: parts,
  exercises,
  tracks,
  stages,
  flags,
} = library;
const weekdays = [
  Weekday.MONDAY,
  Weekday.TUESDAY,
  Weekday.WEDNESDAY,
  Weekday.THURSDAY,
  Weekday.FRIDAY,
  Weekday.SATURDAY,
  Weekday.SUNDAY,
];

async function seedLibrary(tx: Prisma.TransactionClient) {
  for (const muscle of muscles) {
    const data = { code: muscle.id, name: muscle.name, position: muscle.order };
    await tx.muscle.upsert({
      where: { code: data.code },
      create: data,
      update: data,
    });
  }
  for (const part of parts) {
    const data = {
      code: part.id,
      name: part.name,
      description: part.description,
      muscle: { connect: { code: part.muscleId } },
    };
    await tx.musclePart.upsert({
      where: { code: data.code },
      create: data,
      update: data,
    });
  }
  for (const { id: code, ...flag } of flags) {
    await tx.flag.upsert({
      where: { code },
      create: { code, ...flag },
      update: flag,
    });
  }
  for (const e of exercises) {
    const data = {
      slug: e.id,
      name: e.name,
      kind: ExerciseKind[e.kind],
      targetType: TargetType[e.targetType],
      equipment: e.equipment
        .filter((tag) => tag !== 'NONE')
        .map((tag) => Equipment[tag]),
      loggingMethod:
        e.targetType === 'WEIGHT_REPS'
          ? 'REPS_WEIGHT'
          : e.targetType === 'REPS' || e.targetType === 'REPS_PER_SIDE'
            ? 'REPS'
            : 'DONE_ONLY',
      locations: ['GYM'],
      instructions: e.howTo,
      commonMistakes: e.mistakes,
      source: e.source,
      mediaReview: {
        name: e.muscleWikiName,
        status: e.muscleWikiMatchStatus,
        notes: e.muscleWikiMatchNotes,
        checkedOn: e.muscleWikiCheckedOn,
        candidates: e.muscleWikiCandidates,
        recheckQuery: e.muscleWikiRecheckQuery,
      },
    } satisfies Prisma.ExerciseCreateInput;
    const exercise = await tx.exercise.upsert({
      where: { slug: e.id },
      create: data,
      update: data,
    });
    const links = [
      ...e.primaryMusclePartIds.map((code) => ({
        code,
        role: 'PRIMARY' as const,
      })),
      ...e.secondaryMusclePartIds.map((code) => ({
        code,
        role: 'SECONDARY' as const,
      })),
    ];
    await tx.exerciseMusclePart.deleteMany({
      where: { exerciseId: exercise.id },
    });
    for (const { code, role } of links) {
      await tx.exerciseMusclePart.create({
        data: {
          exercise: { connect: { id: exercise.id } },
          musclePart: { connect: { code } },
          role,
        },
      });
    }
  }
}

// The file owns this table, so entries removed from it disappear.
async function seedMedia(tx: Prisma.TransactionClient) {
  const ids = new Map(
    (await tx.exercise.findMany({ select: { id: true, slug: true } })).map(
      (exercise) => [exercise.slug, exercise.id],
    ),
  );
  const positions = new Map<string, number>();
  const rows = media.map(({ exerciseId: slug, purpose, format, ...entry }) => {
    const exerciseId = ids.get(slug);
    assert(exerciseId, `Unknown exercise ${slug}`);
    const key = slug + purpose;
    const position = (positions.get(key) ?? 0) + 1;
    positions.set(key, position);
    return {
      ...entry,
      exerciseId,
      position,
      purpose: MediaPurpose[purpose as MediaPurpose],
      format: MediaFormat[format as MediaFormat],
    };
  });
  await tx.exerciseMedia.deleteMany();
  await tx.exerciseMedia.createMany({ data: rows });
}

async function seedTracks(tx: Prisma.TransactionClient) {
  for (const track of tracks) {
    // Every user starts at position 1. Ignore the source's experience offsets.
    const data = {
      code: track.id,
      location: 'GYM' as const,
      musclePart: { connect: { code: track.musclePartId } },
    };
    await tx.track.upsert({
      where: { code: track.id },
      create: data,
      update: data,
    });
    const ordered = stages
      .filter((s) => s.trackId === track.id)
      .sort((a, b) => a.order - b.order);
    assert.equal(ordered[0]?.order, 1, track.id);
    for (const [index, stage] of ordered.entries()) {
      assert.equal(stage.order, index + 1, stage.id);
      const target = {
        code: stage.id,
        position: stage.order,
        sets: stage.sets,
        repMin: stage.repMin,
        repMax: stage.repMax,
        timeSec: stage.timeSec,
        restSec: stage.restSec,
        effortNote: stage.effortNote,
        notes: stage.notes,
        moveOnRule: stage.moveOnRule ?? Prisma.DbNull,
        track: { connect: { code: track.id } },
        exercise: { connect: { slug: stage.exerciseId } },
      };
      await tx.trackStage.upsert({
        where: { code: stage.id },
        create: target,
        update: target,
      });
    }
  }
}

async function seedDraft(tx: Prisma.TransactionClient) {
  const key = template.id;
  const version = 1;
  const draft = await tx.planTemplate.upsert({
    where: { key_version: { key, version } },
    create: {
      key,
      version,
      name: template.name,
      location: 'GYM',
      trainingDays: template.daysPerWeek,
      rules: template.rules,
      isPublished: false,
    },
    update: {},
  });
  assert(
    !draft.isPublished &&
      draft.trainingDays === 5 &&
      draft.location === 'GYM' &&
      !draft.experience,
    'Expected a shared five-day gym draft',
  );
  for (const day of days) await seedDay(tx, draft.id, day);
}

async function seedDay(
  tx: Prisma.TransactionClient,
  templateId: string,
  day: (typeof days)[number],
) {
  const sections = plan.sections.filter((s) => s.planDayId === day.id);
  const items = plan.planItems.filter((item) =>
    sections.some((s) => s.id === item.sectionId),
  );
  const weekday = weekdays[day.defaultWeekday - 1];
  assert(weekday, day.id);
  const templateDay = await tx.planTemplateDay.upsert({
    where: {
      templateId_position: { templateId, position: day.order },
    },
    create: {
      templateId,
      position: day.order,
      weekday,
    },
    update: { weekday },
  });
  const dayId = templateDay.id;
  const groupIds = new Map<string, string>();
  // Group the main slots by their primary training focus, keeping one shared section.
  const focusCodes = new Set<string>();
  for (const item of items
    .filter((i) => i.itemType === 'SLOT')
    .sort((a, b) => a.order - b.order)) {
    const part = parts.find((p) => p.id === item.musclePartId);
    assert(part, item.id);
    focusCodes.add(part.muscleId);
  }
  for (const [index, code] of [...focusCodes].entries()) {
    const muscle = muscles.find((m) => m.id === code);
    assert(muscle, code);
    const focus = code === 'ABS' ? 'Abs' : muscle.name;
    const position = index + 1;
    const group = await tx.planTemplateGroup.upsert({
      where: { dayId_position: { dayId, position } },
      create: { dayId, position, focus },
      update: { focus },
    });
    groupIds.set(code, group.id);
  }
  for (const section of sections) {
    const sectionRow = await tx.planTemplateSection.upsert({
      where: { dayId_position: { dayId, position: section.order } },
      create: { dayId, position: section.order, name: section.type },
      update: { name: section.type },
    });
    for (const item of items.filter((i) => i.sectionId === section.id)) {
      const part = item.musclePartId
        ? await tx.musclePart.findUniqueOrThrow({
            where: { code: item.musclePartId },
            select: { id: true, muscle: { select: { code: true } } },
          })
        : null;
      const groupId = part ? groupIds.get(part.muscle.code) : null;
      if (part) assert(groupId, `Missing focus for ${part.muscle.code}`);
      const data = {
        dayId,
        groupId,
        musclePartId: part?.id ?? null,
        type: PlanItemType[item.itemType],
        cueText: item.cueText,
        dose: item.dose ?? Prisma.DbNull,
        exerciseId: item.exerciseId
          ? (
              await tx.exercise.findUniqueOrThrow({
                where: { slug: item.exerciseId },
              })
            ).id
          : null,
        showIfFlagId: item.showIfFlagId
          ? (
              await tx.flag.findUniqueOrThrow({
                where: { code: item.showIfFlagId },
              })
            ).id
          : null,
      };
      const position = { sectionId: sectionRow.id, position: item.order };
      await tx.planItem.upsert({
        where: { sectionId_position: position },
        create: { ...position, ...data },
        update: data,
      });
    }
  }
}

async function main() {
  assert(process.env.DATABASE_URL, 'Set DATABASE_URL in backend/.env');
  const url = new URL(process.env.DATABASE_URL);
  assert(
    ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname) &&
      /^\/(gymTracker_dev|gymtracker_test_[a-z0-9]+)$/.test(url.pathname),
    'Use local development or an isolated test database',
  );
  assert.equal(plan.dependsOn, library.version);
  assert.equal(days.length, template.daysPerWeek);
  assert.deepEqual(
    [
      plan.sections.length,
      plan.planItems.length,
      tracks.length,
      stages.length,
      exercises.length,
    ],
    [15, 98, 20, 45, 88],
  );
  for (const item of plan.planItems.filter((i) => i.itemType === 'SLOT')) {
    assert(
      tracks.some(
        (t) => t.location === 'GYM' && t.musclePartId === item.musclePartId,
      ),
      item.id,
    );
  }
  const publish = process.argv.includes('--publish');
  const where = { key_version: { key: template.id, version: 1 } };
  const db = new PrismaClient({
    adapter: new PrismaPg({ connectionString: url.href }),
  });
  try {
    const status = await db.$transaction(
      async (tx) => {
        const existing = await tx.planTemplate.findUnique({ where });
        if (existing?.isPublished) {
          await seedMedia(tx);
          return 'already published, media updated';
        }
        await seedLibrary(tx);
        await seedMedia(tx);
        await seedTracks(tx);
        await seedDraft(tx);
        if (!publish) return 'seeded as draft';
        const scoped = {
          section: { day: { template: { key: template.id, version: 1 } } },
        };
        assert.equal(await tx.planItem.count({ where: scoped }), 98);
        assert.equal(
          await tx.planItem.count({ where: { ...scoped, showIfFlagId: null } }),
          69,
        );
        await tx.planTemplate.update({ where, data: { isPublished: true } });
        return 'published';
      },
      {
        timeout: 30000,
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      },
    );
    console.log('Five-day gym template', status, 'in', url.pathname.slice(1));
  } finally {
    await db.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
