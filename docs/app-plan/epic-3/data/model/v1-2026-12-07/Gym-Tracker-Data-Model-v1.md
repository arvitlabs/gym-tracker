# Gym Tracker — Data Model & DB Schema (v1)

Dec 7, 2026 · goes with Spec v3 · target: PostgreSQL + Prisma

**Four groups of data:**
1. **Library:** what exists.
2. **Progression:** how users get better.
3. **Plan templates:** what a week looks like.
4. **User data:** answers, state, logs.

Groups 1–3 are **seed content** we prepare. Group 4 is created by the app.

```
LIBRARY                    PROGRESSION                     PLAN TEMPLATE
Muscle                     Track (part × location)         PlanTemplate (5-day)
 └─ MusclePart ──────────►  └─ Stage 1 → 2 → 3 …            └─ PlanDay
Exercise ◄──────────────────── each Stage uses an Exercise      └─ Section (warm-up / main / cool-down)
Flag ◄──────────────────────────────────────────────────────────    └─ PlanItem → MusclePart (main) or Exercise + dose
                                                                                + optional showIf Flag
USER
User ─ Profile ─ UserFlag
     ─ UserPlan ─ UserPlanDay (weekday) ─ UserItemOrder (reorders)
     ─ UserTrackState (current stage + working weight per Track) ─ StageChange (history)
     ─ WorkoutSession (location) ─ SetLog
     ─ BodyWeightLog
```

---

## 1. Library

### Muscle
| Field | Type | Notes |
|---|---|---|
| id | string | e.g. `CHEST` |
| name | string | Chest |
| order | int | Display order |

### MusclePart
| Field | Type | Notes |
|---|---|---|
| id | string | e.g. `CHEST_UPPER` |
| muscleId | → Muscle | |
| name | string | Upper chest |
| description | string | What it is / how it's trained |
| homeFallback | enum `NEAREST` \| `SKIP` | When this part has no home track |
| fallbackExerciseId | → Exercise, nullable | Used when homeFallback = `NEAREST` |

### Exercise
One row per movement, reused by stages, warm-ups and cool-downs.

| Field | Type | Notes |
|---|---|---|
| id | string | e.g. `INCLINE_DB_PRESS` |
| name | string | |
| kind | enum `STRENGTH` \| `WARMUP` \| `MOBILITY` \| `STRETCH` \| `CARDIO` | |
| targetType | enum `WEIGHT_REPS` \| `REPS` \| `TIME` \| `BREATHS` \| `REPS_PER_SIDE` \| `TIME_PER_SIDE` \| `ASSISTED` | How it's measured |
| equipment | enum[] | `NONE`, `BAND`, `FOAM_ROLLER`, `DUMBBELL`, `BARBELL`, `MACHINE`, `CABLE`, `BENCH`, `BIKE`, `PULLUP_BAR` |
| primaryMusclePartIds | → MusclePart[] | For the body map |
| secondaryMusclePartIds | → MusclePart[] | |
| howTo | string[] | Steps |
| mistakes | string[] | |
| mediaUrl | string, nullable | |
| area | string, nullable | Body area for warm-up / cool-down moves (e.g. "Hip flexors") |

### Flag
| Field | Type | Notes |
|---|---|---|
| id | string | `FORWARD_HEAD`, `ROUNDED_SHOULDERS`, `LOWER_BACK_ARCH`, `KNEE_PAIN`, `DESK_JOB`… |
| group | enum `POSTURE` \| `PAIN` \| `LIFESTYLE` | |
| label | string | Shown in onboarding |

---

## 2. Progression

### Track
| Field | Type | Notes |
|---|---|---|
| id | string | e.g. `CHEST_UPPER_GYM` |
| musclePartId | → MusclePart | |
| location | enum `GYM` \| `HOME` | |
| beginnerStartStage | int | Usually 1 |
| intermediateStartStage | int | Set per track |

Unique: (musclePartId, location).

### Stage
| Field | Type | Notes |
|---|---|---|
| id | string | |
| trackId | → Track | |
| order | int | 1, 2, 3… |
| exerciseId | → Exercise | |
| sets | int | |
| repMin / repMax | int, nullable | For rep-based targets |
| timeSec | int, nullable | For timed targets |
| restSec | int | |
| effortNote | string | e.g. "stop with 2–3 reps left" |
| moveOnRule | json | e.g. `{ "allSetsAtTop": true, "sessions": 2 }`, shown as a hint |
| notes | string, nullable | e.g. "half reps on the last set" |

---

## 3. Plan templates

### PlanTemplate
| Field | Type | Notes |
|---|---|---|
| id | string | `PLAN_5DAY` |
| name | string | |
| daysPerWeek | int | 5 (4 later) |
| rules | json | Ease-in, effort, tempo, weight progression, rest days, duplicate rule |

### PlanDay
| Field | Type | Notes |
|---|---|---|
| id | string | |
| templateId | → PlanTemplate | |
| order | int | Day 1…5 |
| title | string | "Chest + Abs" |
| defaultWeekday | int | 1 = Mon … |

### Section
| Field | Type | Notes |
|---|---|---|
| id | string | |
| planDayId | → PlanDay | |
| type | enum `WARMUP` \| `MAIN` \| `COOLDOWN` | All behave the same in the UI |
| order | int | |

### PlanItem
| Field | Type | Notes |
|---|---|---|
| id | string | |
| sectionId | → Section | |
| order | int | |
| itemType | enum `SLOT` \| `FIXED` \| `CUE` | SLOT = muscle part (resolved via track + stage); FIXED = exercise + dose; CUE = text tip |
| musclePartId | → MusclePart, nullable | For `SLOT` |
| exerciseId | → Exercise, nullable | For `FIXED` |
| dose | json, nullable | For `FIXED`, e.g. `{ "reps": 10 }`, `{ "sets": 2, "repMin": 10, "repMax": 15 }`, `{ "breaths": 5, "perSide": true }` |
| cueText | string, nullable | For `CUE` |
| showIfFlagId | → Flag, nullable | Null = "Always" |

---

## 4. User data (created by the app)

### User
| Field | Type | Notes |
|---|---|---|
| id | uuid | |
| name | string | |
| phone | string, unique | |
| email | string, unique | |
| passwordHash | string | |

### Profile
| Field | Type | Notes |
|---|---|---|
| userId | → User | 1:1 |
| heightCm, weightKg, age, gender | | |
| goal | enum | |
| experience | enum `BEGINNER` \| `INTERMEDIATE` | Sets starting stages |
| defaultLocation | enum `GYM` \| `HOME` | A default, not fixed |
| daysPerWeek | int | |

### UserFlag
| Field | Type | Notes |
|---|---|---|
| userId | → User | |
| flagId | → Flag | |

### UserPlan, UserPlanDay, UserItemOrder
| Entity | Fields | Notes |
|---|---|---|
| UserPlan | id, userId, templateId, active, createdAt | The user's copy |
| UserPlanDay | id, userPlanId, planDayId, weekday | Moving days between weekdays |
| UserItemOrder | userPlanId, planItemId, order | Reordering within a section ("Reset" deletes these rows) |

### UserTrackState
| Field | Type | Notes |
|---|---|---|
| id | uuid | |
| userId | → User | |
| trackId | → Track | Unique (userId, trackId), so gym and home are separate |
| currentStageId | → Stage | |
| workingWeightKg | decimal, nullable | |
| updatedAt | timestamp | |

Created at onboarding for gym tracks. Home tracks are created on the first home day.

### StageChange (append-only)
| Field | Type |
|---|---|
| id, userId, trackId, fromStageId, toStageId, changedAt | |

### WorkoutSession
| Field | Type | Notes |
|---|---|---|
| id | uuid (client-generated) | Offline sync |
| userId | → User | |
| userPlanDayId | → UserPlanDay | |
| location | enum `GYM` \| `HOME` | From the dropdown at Start |
| startedAt / endedAt | timestamp | |
| status | enum `IN_PROGRESS` \| `COMPLETED` \| `ABANDONED` | |

### SetLog (append-only)
| Field | Type | Notes |
|---|---|---|
| id | uuid (client-generated) | |
| sessionId | → WorkoutSession | |
| planItemId | → PlanItem | |
| exerciseId | → Exercise | Actual exercise done |
| stageId | → Stage, nullable | For `SLOT` items |
| setNumber | int | |
| weightKg, reps, timeSec | nullable | Actuals |
| done | bool | Warm-up / cool-down items log done only |
| loggedAt | timestamp (client) | |

### BodyWeightLog
| Field | Type |
|---|---|
| id, userId, weightKg, date | |

Streaks, weekly ring and best lifts are **computed** from WorkoutSession and SetLog, not stored.

---

## How a workout is built (resolve logic)

1. Get the user's plan day → its sections → items (apply the user's reorders).
2. Drop items whose `showIfFlagId` isn't one of the user's flags.
3. Location = today's dropdown (default = `Profile.defaultLocation`).
4. For each `SLOT` item:
   - Find the Track for (musclePart, location) → UserTrackState → current Stage → exercise + target + working weight.
   - No track at home → apply `homeFallback`.
5. For each `FIXED` item: hide or swap it if its equipment isn't available at that location.
6. Remove duplicate exercises within the same section (the same move may appear in both the warm-up and the cool-down).

---

## Data to prepare first (5-day gym plan)

| # | Data | What to fill | Source |
|---|---|---|---|
| 1 | **Muscle & MusclePart** | All 6 muscles and their fixed parts. E.g. Chest: upper / mid / lower-outer; Back: width (vertical pull), thickness (row), lower lats; Legs: squat pattern, hinge, knee flexion, glutes, calves; Shoulders: front / side / rear; Arms: biceps, biceps-brachialis, triceps, triceps long head; Abs: upper (crunch), lower (reverse crunch), anti-extension (plank) | Exercise Library + chest breakdown |
| 2 | **Exercise (strength)** | Every gym exercise from the library (beginner + intermediate), with kind, targetType, equipment, muscle parts, how-to, mistakes | Exercise Library, Part B |
| 3 | **Exercise (warm-up / cool-down)** | Every warm-up and stretch move used in the 5-day plan, with equipment tags | Mobility doc + 5-day plan |
| 4 | **Track + Stage (gym)** | One gym track per muscle part, with stages built from the beginner → intermediate exercises; start stages for beginner and intermediate | Exercise Library B1 + B2 |
| 5 | **Flag** | `FORWARD_HEAD`, `ROUNDED_SHOULDERS`, `LOWER_BACK_ARCH` (+ pain flags later) | Onboarding |
| 6 | **PlanTemplate 5-day** | 5 days → sections → items: main = muscle-part slots; warm-up/cool-down = exercise + dose + showIf flag | 5-day plan, re-cut into slots |

**Status:** items 1–6 are prepared, kept in two separate sets:
- **Library** (items 1–5): "Gym Tracker — Gym Library Seed Data (v1)" + `gym-library-seed-v1.json`. Shared by every plan.
- **Plan** (item 6): "Gym Tracker — 5-Day Plan Template Seed Data (v1)" + `plan-5day-seed-v1.json`. Points into the library by ID.

**Later:** home tracks (bodyweight ladders), 4-day template, pain-flag rows.

**Known content gaps to fix while preparing:**
- Upper chest slot needs a Stage 1 (incline machine press: not in the library yet).
- Old beginner chest day had no upper-chest exercise; the slot model fixes this.
