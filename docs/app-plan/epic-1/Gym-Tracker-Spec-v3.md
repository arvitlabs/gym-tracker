# Gym Tracker — Spec (v3)

Dec 7, 2026 · Bhaskar Mantri · revises Spec v2 (Oct 31)

**What changed from v2:**
- Beginner/intermediate plans → **one plan per day count, with stage tracks per muscle part**.
- Gym/home is **no longer fixed in the plan**: a default in the profile, changeable per day.
- Pain/posture → **flags inside each day's plan**.
- First build target: **5-day gym plan**.
- Data model: see **"Gym Tracker — Data Model & DB Schema (v1)"**.

## The pitch

A gym app that asks about your body, goal and schedule, then gives you a weekly workout plan you can follow, customize and log every day. Each workout is built from sections (warm-up, main, cool-down). Each muscle part progresses through stages you control, and the whole reason the app exists is to make you *consistent*.

**North star:** gym consistency is hard. Every feature is judged by one question: does it make the user show up again tomorrow?

## Problem & users

**Primary user:** beginner-to-intermediate gym-goers who don't know what to do each day, so they copy random routines or wander between machines and quit.

**Secondary user:** desk-job or recurring-pain people (lower back, neck, shoulders) who want relief and mobility work.

**The gap:** existing apps either log or plan, not both, and treat recovery as an afterthought. This app does plan + log + warm-up/stretch in one place, built around consistency.

## Scope — modules (v1)

| # | Module | What it covers |
| --- | --- | --- |
| 1 | Onboarding & Accounts | Sign up / log in; body stats, goal, experience (→ starting stages), default location, days per week, optional desk job / pain / posture (→ flags) |
| 2 | Plan Engine | Plan template (muscle-part slots per day); move days between weekdays; reorder within a section; per-track stage progression |
| 3 | Add-on Engine | Warm-up and cool-down sections; rows shown "Always" or only when a user flag matches |
| 4 | Daily Workout & Logging | Today screen with location dropdown; sectioned workout; log weight + reps + done; offline-first with sync |
| 5 | Exercise Library | Muscles, muscle parts, exercises (strength + warm-up + stretch), tracks and stages, instructions and media |
| 6 | Progress & Consistency | Streaks, history, past-workout detail, best lifts |

## Non-goals (v1)

Nutrition/diet · social features · wearable sync · AI chat coach · payments · producing our own video content · public launch (2–3 private testers only).

## North star: consistency

1. **Zero-friction start:** Today surfaces today's workout; a central Play button starts or swaps today's session.
2. **Streaks with forgiveness:** rest days and a streak freeze; home workouts count the same as gym workouts.
3. **Visible progress:** streak, weekly ring, best lifts, body map of what you trained.
4. **Motivation-first home:** the Today screen leads with your own progress.

## Success criteria

- A tester logs **≥3 planned workouts/week for 3 straight weeks** without nagging.
- Install → first plan in **under 3 minutes**.
- A full workout logged **with one thumb, between sets**.
- Bhaskar uses it himself for **4 consecutive weeks**.

## Core model (new in v3)

### 1. The plan says *which muscle parts*; tracks say *which exercise*

- **Muscle → muscle parts.** Each muscle has fixed parts to target. Example: Chest = upper / mid / lower-outer.
- **Plan template:** days → sections (warm-up / main / cool-down) → items.
  - **Main items point to a muscle part** ("Upper chest"), not to an exercise.
  - **Warm-up / cool-down items** are a fixed exercise + dose.
- **Track:** for one muscle part in one location (gym or home), an ordered list of **stages**.
- **Stage:** one exercise + target (sets × reps, rest) + "move on when" rule.
  - Example, Upper chest · Gym: Stage 1 incline machine press → Stage 2 incline DB press → Stage 3 incline DB press + half reps.

### 2. No beginner/intermediate plans

- One template per day count (**5-day first**, 4-day later).
- The **experience** answer only sets the **starting stage** on each track. Beginner = Stage 1; intermediate = a later stage, set per track.

### 3. Two kinds of progress

| Kind | What changes | How |
| --- | --- | --- |
| **Within a stage** | Weight goes up | Double progression: when every set hits the top of the rep range, add the smallest step |
| **Next stage** | Exercise gets harder | User taps **"Move to next stage"** (manual) when the move-on rule is met |

Each track progresses on its own (e.g. chest at Stage 3, legs at Stage 1).

### 4. Location: gym or home, per day

- **Profile** has a **default location** (Gym / Home). It's a default, not fixed.
- **Today / start screen:** a **dropdown (Gym / Home)** pre-set to the default. It changes the location **for that day only**.
- **Locked once the workout starts.** The next day goes back to the default.
- The same muscle parts resolve to the **gym track or home track**.
  - Each track keeps its own stage, so gym progress is untouched by home days.
- **No home track for a part** → fallback rule on the muscle part: nearest home exercise, or skip.
- **Equipment** tags on exercises hide or swap warm-up/cool-down items the user can't do at home (bike, foam roller).
- **Date-range override** ("away for a week"): parked for later.

### 5. Pain / posture flags

- Onboarding answers become **flags**: `FORWARD_HEAD`, `ROUNDED_SHOULDERS`, `LOWER_BACK_ARCH`, pain areas, `DESK_JOB`.
- Every plan item has an optional **"show if" flag**. Rows marked "Always" show for everyone; flagged rows appear only for users with that flag.
- Multiple flags stack; duplicates on the same day show once.

### 6. Rest days

- **Walking only.** No exercises assigned.

## Key decisions (locked)

| Decision | Choice |
| --- | --- |
| Platform | PWA, offline-first |
| Frontend | React + Vite + TypeScript; IndexedDB (Dexie) for local logs |
| Backend | NestJS + PostgreSQL + Prisma |
| Sync | Append-only logs, client-generated id + timestamp; log offline → push when online |
| Accounts | Sign up (phone + email unique, name, password); log in with phone + password |
| Onboarding end | Review & generate (no red-flag gate); Generate → plan |
| Plan structure | **One template per day count; main items = muscle-part slots** |
| Levels | **No beginner/intermediate plans; experience sets starting stages** |
| Progression | Stage tracks per muscle part; weight increases within a stage; manual "next stage" |
| Location | **Profile default + per-day dropdown before Start**; separate gym/home tracks and stages |
| Pain/posture | Flags on plan items ("show if") |
| Rest days | Walking only |
| First build | **5-day gym plan** |

## Phasing (to re-divide after the data model is final)

| Area | Proposed phase |
| --- | --- |
| Muscle-part slots, gym tracks and stages (weight + reps), manual next stage | Phase 1 |
| Profile default location + per-day dropdown | Phase 1 (the screen), with home tracks when ready |
| Home tracks (bodyweight: reps-only, timed holds, assisted, per side) | Phase 2 (needs the extra target types) |
| Flagged warm-up/cool-down rows | Data ready now; activation phase to decide |
| 4-day template | After the 5-day plan |
| Add/remove/swap exercises, exercise picker | Phase 2 |
| App suggests the next stage (auto-progression) | Phase 3 |
| Date-range location override | Later |

## Screens (changes from v2 marked ✱)

Bottom nav: **Today · Plan · ▶ · Progress · Profile**.

| # | Screen | What it does |
| --- | --- | --- |
| 01 | Welcome | Pitch + Get started; Log in link |
| 02 | Sign up | name, phone (unique), email (unique), password |
| 03 | Log in | phone + password |
| 04 | Body & Goal | height, weight, age, gender; goal |
| 05 ✱ | Experience, Location & Schedule | Beginner / Intermediate (**sets starting stages**), **default location** Gym / Home, days per week (**5 first**) |
| 06 ✱ | Lifestyle & Body | optional: desk job, pain areas (multi), posture concerns (multi) → **flags** |
| 07 | Review & Generate | summary + one-line disclaimer; Generate → Plan Result |
| 08 | Plan Result | the generated week (muscle focus per day); Looks good → Today, Reorder → Plan |
| 09 | Plan · Week | move days between weekdays; reorder items within a section; Reset to recommended |
| 10 ✱ | Track Stages | a **muscle part's** stages (exercise + sets × reps + weight); current stage; "Move to next stage" (manual) |
| 11 ✱ | Today | motivation hero, today card, **location dropdown (default pre-selected)**, Start / Resume |
| 12 ✱ | Active Workout | timer; warm-up / main / cool-down; main items show the **current stage's exercise** for the chosen location; log weight + reps + done; location locked |
| 13 | Workout list | all items by section with status; tap to jump |
| 14 | Workout Complete | body map, count, streak, volume, best lifts |
| 15 ✱ | Exercise Detail | media, how-to, mistakes, **the track's stage chain** |
| 16 | Progress | streak (+ freeze), month count, body-weight trend + log, best lifts, history |
| 17 | Past-workout detail | each set's actual vs target, per section; shows location |
| 18 ✱ | Profile | stats, goal, experience, current plan, **default location**, reminder on/off + time |

## Content docs

- **Exercise Library (Final v1):** exercises, how-to, sets/reps.
- **Mobility & Injury Prevention:** warm-ups, cool-downs, posture and pain routines.
- **Beginner 5-Day Plan (v1):** day-by-day content. To be re-cut into the slot/stage model.
- **Data Model & DB Schema (v1):** entities, fields, and the data to prepare.

## Status & next gate

- **Epic 2 (Design):** in progress; screens 05, 06, 10, 11, 12, 15, 18 need updating for v3.
- **Next:** prepare the 5-day gym data (see the schema doc's checklist) → finalize the schema → divide into phases → Epic 3 (schema + sync build).
