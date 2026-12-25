# Gym Tracker — 5-Day Plan Template Seed Data (v1)

Dec 25, 2026 · revision 2 of the Dec 7 seed · the **5-day plan template only**: days, sections and rows. Exercises, tracks, stages and flags live in **Gym Library Seed Data (v1)**; this template only points to them by ID.

**Companion file:** `plan-5day-seed-v1.json` (same data, ready to load).

**Counts:** 1 template · 5 days · 15 sections · 98 rows

---

## 5-day template (`PLAN_5DAY`)

**Plan rules:**
- Ease-in: first 2 weeks, 2 sets per main exercise, stop with 3–4 reps left.
- Effort: Beginner stages: stop with 2–3 reps left; later stages: 0–2.
- Tempo: Lift with control, lower in 2–3 s.
- Weight: Double progression: when every set reaches the top of the rep range for 2 sessions in a row, add the smallest weight step and go back to the bottom of the range (the 2-for-2 rule).
- Rest days: Walking only.
- Duplicates: If the same exercise appears twice in the same section for a user, show it once.

**How to read the rows:**
- **Slot** = a muscle part. The app shows the exercise, sets and reps from the user's current stage on that part's track.
- **Fixed** = always the same exercise and dose.
- **Cue** = a text tip.
- **Show** = *Always*, or a flag that must be selected.

### Day 1 (Mon) — Chest + Abs

**Warm-up**

| # | Type | Item | Dose | Show |
|---|---|---|---|---|
| 1 | Fixed | Arm circles / scapular reaches | 10 reps | Always |
| 2 | Fixed | Shoulder dislocates (band or stick) | 10 reps | Always |
| 3 | Fixed | Band pull-aparts | 15 reps | Always |
| 4 | Fixed | Side-lying external rotation (light) | 12–15 reps per side (light) | Always |
| 5 | Fixed | Foam roller thoracic extension | 3 positions × 3 breaths | Always |
| 6 | Cue | Ramp-up sets on the first main exercise: light ×10, then medium ×5. | — | Always |

**Main**

| # | Type | Item | Dose | Show |
|---|---|---|---|---|
| 1 | Slot | **Upper chest** (Stage 1: Incline machine press) | from stage (S1: 3 × 10–12) | Always |
| 2 | Slot | **Mid chest** (Stage 1: Machine chest press) | from stage (S1: 3 × 10–12) | Always |
| 3 | Slot | **Lower / outer chest** (Stage 1: Pec deck / machine fly) | from stage (S1: 2 × 12–15) | Always |
| 4 | Slot | **Upper abs** (Stage 1: Crunch) | from stage (S1: 3 × 12–15) | Always |
| 5 | Slot | **Lower abs** (Stage 1: Reverse crunch (knees tucked)) | from stage (S1: 3 × 10–15) | Always |
| 6 | Fixed | RKC plank | 3 × 10–30 s | `LOWER_BACK_ARCH` |
| 7 | Fixed | Bird dog | 2 × 8–10 per side, 3 s hold | `LOWER_BACK_ARCH` |
| 8 | Cue | Keep your head in line with your spine — don't push the chin forward. Especially on presses. | — | `FORWARD_HEAD` |

**Cool-down**

| # | Type | Item | Dose | Show |
|---|---|---|---|---|
| 1 | Fixed | Wall pec stretch | 5–10 reps per side (slides per arm) | Always |
| 2 | Fixed | Thoracic extension on a bench (prayer stretch) | 10 reps, 2 s hold | Always |
| 3 | Fixed | Wall slides | 2 × 10–15 | Always |
| 4 | Fixed | Cobra stretch | 3–5 breaths | Always |
| 5 | Fixed | Prone Y raise | 2 × 10, 2 s hold | `ROUNDED_SHOULDERS` |
| 6 | Fixed | Shoulder dislocates (band or stick) | 2 × 10 | `ROUNDED_SHOULDERS` |
| 7 | Fixed | SCM neck stretch | 30–60 s per side | `FORWARD_HEAD` |
| 8 | Fixed | Scalene stretch | 30–60 s per side | `FORWARD_HEAD` |
| 9 | Fixed | Chin tucks | 15 reps, 2 s hold (lying) | `FORWARD_HEAD` |

### Day 2 (Tue) — Back

**Warm-up**

| # | Type | Item | Dose | Show |
|---|---|---|---|---|
| 1 | Fixed | Arm swings | 10 reps | Always |
| 2 | Fixed | Torso rotations | 10 reps per side | Always |
| 3 | Fixed | Cat-cow | 1 min | Always |
| 4 | Fixed | Band pull-aparts | 15 reps | Always |
| 5 | Cue | Ramp-up sets on the first main exercise: light ×10, then medium ×5. | — | Always |

**Main**

| # | Type | Item | Dose | Show |
|---|---|---|---|---|
| 1 | Slot | **Lats — width** (Stage 1: Lat pulldown, wide grip) | from stage (S1: 3 × 10–12) | Always |
| 2 | Slot | **Mid back — thickness** (Stage 1: Seated cable row) | from stage (S1: 3 × 10–12) | Always |
| 3 | Slot | **Lats — lower** (Stage 1: Lat pulldown, close / neutral grip) | from stage (S1: 2 × 10–12) | Always |
| 4 | Fixed | Band pull-aparts | 2 × 10 | `ROUNDED_SHOULDERS` |
| 5 | Fixed | Y-W-T raises | 3 × 6 | `ROUNDED_SHOULDERS` |
| 6 | Cue | Keep your head in line with your spine — don't push the chin forward. Don't jut the chin toward the handle on rows. | — | `FORWARD_HEAD` |

**Cool-down**

| # | Type | Item | Dose | Show |
|---|---|---|---|---|
| 1 | Fixed | Prone Y raise | 2 × 10, 2 s hold | Always |
| 2 | Fixed | Child's pose (lat stretch) | 3–5 breaths | Always |
| 3 | Fixed | Thread the needle | 3–5 breaths per side | Always |
| 4 | Fixed | Downward dog | 3–5 breaths | Always |
| 5 | Fixed | Foam roller thoracic extension | 3 positions × 3 breaths | `ROUNDED_SHOULDERS` |
| 6 | Fixed | Suboccipital ball release | 10 breaths per side | `FORWARD_HEAD` |

### Day 3 (Wed) — Legs

**Warm-up**

| # | Type | Item | Dose | Show |
|---|---|---|---|---|
| 1 | Fixed | Easy cycling | 5 min | Always |
| 2 | Fixed | Leg swings, front–back | 10 reps per side | Always |
| 3 | Fixed | Leg swings, side to side | 10 reps per side | Always |
| 4 | Fixed | Deep squat hold | 5 ×, 3 s hold | Always |
| 5 | Fixed | Spiderman lunge | 5 reps per side | Always |
| 6 | Fixed | Knee-to-wall ankle rocks | 10 reps per side | Always |
| 7 | Fixed | Pelvic tilt drill (lying) | 10 reps | `LOWER_BACK_ARCH` |
| 8 | Fixed | Pelvic tilt drill (standing) | 10 reps | `LOWER_BACK_ARCH` |
| 9 | Cue | Ramp-up sets on the first main exercise: light ×10, then medium ×5. | — | Always |

**Main**

| # | Type | Item | Dose | Show |
|---|---|---|---|---|
| 1 | Slot | **Quads — squat pattern** (Stage 1: Leg press) | from stage (S1: 3 × 10–12) | Always |
| 2 | Slot | **Hamstrings — knee flexion** (Stage 1: Seated leg curl) | from stage (S1: 3 × 12–15) | Always |
| 3 | Slot | **Hamstrings — hip hinge** (Stage 1: Dumbbell Romanian deadlift) | from stage (S1: 2 × 10–12) | Always |
| 4 | Slot | **Glutes** (Stage 1: Dumbbell hip thrust) | from stage (S1: 3 × 10–15) | Always |
| 5 | Slot | **Calves** (Stage 1: Standing calf raise on a step) | from stage (S1: 3 × 12–15) | Always |
| 6 | Cue | Hip thrust: tuck your pelvis — at the top, a straight line from head to knees; don't push the belly button up. | — | `LOWER_BACK_ARCH` |

**Cool-down**

| # | Type | Item | Dose | Show |
|---|---|---|---|---|
| 1 | Fixed | Easy cycling | 5 min | Always |
| 2 | Fixed | Kneeling hip flexor stretch | 30–45 s per side | Always |
| 3 | Fixed | Half-split hamstring stretch | 3–5 breaths per side | Always |
| 4 | Fixed | Pigeon stretch | 30–45 s per side | Always |
| 5 | Fixed | 90/90 drill | 5 reps per side | Always |
| 6 | Fixed | Couch stretch | 10 breaths per side | `LOWER_BACK_ARCH` |
| 7 | Cue | Hip flexor stretch: tuck the pelvis and brace the abs; hold about 10 breaths per side. | — | `LOWER_BACK_ARCH` |

### Day 4 (Thu) — Shoulders + Abs

**Warm-up**

| # | Type | Item | Dose | Show |
|---|---|---|---|---|
| 1 | Fixed | Full can raise | 2 × 10–15 (light) | Always |
| 2 | Fixed | Side-lying external rotation (light) | 2 × 10–15 per side (light) | Always |
| 3 | Fixed | External rotation press | 2 × 10–15 (light) | Always |
| 4 | Fixed | Wall slides | 10 reps | Always |
| 5 | Cue | Ramp-up sets on the first main exercise: light ×10, then medium ×5. | — | Always |

**Main**

| # | Type | Item | Dose | Show |
|---|---|---|---|---|
| 1 | Slot | **Front delts** (Stage 1: Machine shoulder press) | from stage (S1: 3 × 10–12) | Always |
| 2 | Slot | **Side delts** (Stage 1: Dumbbell lateral raise) | from stage (S1: 3 × 12–15) | Always |
| 3 | Slot | **Rear delts** (Stage 1: Reverse pec deck) | from stage (S1: 3 × 12–15) | Always |
| 4 | Slot | **Upper abs** (Stage 1: Crunch) | from stage (S1: 3 × 12–15) | Always |
| 5 | Slot | **Lower abs** (Stage 1: Reverse crunch (knees tucked)) | from stage (S1: 3 × 10–15) | Always |
| 6 | Fixed | RKC plank | 3 × 10–30 s | `LOWER_BACK_ARCH` |
| 7 | Fixed | Bird dog | 2 × 8–10 per side, 3 s hold | `LOWER_BACK_ARCH` |
| 8 | Cue | Keep your head in line with your spine — don't push the chin forward. Head stays stacked over the shoulders on presses and raises. | — | `FORWARD_HEAD` |

**Cool-down**

| # | Type | Item | Dose | Show |
|---|---|---|---|---|
| 1 | Fixed | Neck side stretch | 3–5 breaths per side | Always |
| 2 | Fixed | Chin tucks | 15 reps, 2 s hold | Always |
| 3 | Fixed | Thread the needle | 3–5 breaths per side | Always |
| 4 | Fixed | Child's pose (lat stretch) | 3–5 breaths | Always |
| 5 | Fixed | SCM neck stretch | 30–60 s per side | `FORWARD_HEAD` |
| 6 | Fixed | Scalene stretch | 30–60 s per side | `FORWARD_HEAD` |
| 7 | Fixed | Suboccipital ball release | 10 breaths per side | `FORWARD_HEAD` |
| 8 | Fixed | Thoracic extension on a bench (prayer stretch) | 2 × 10 | `ROUNDED_SHOULDERS` |
| 9 | Fixed | Quadruped reach (thoracic rotation) | 2 × 6 per side | `ROUNDED_SHOULDERS` |

### Day 5 (Fri) — Arms

**Warm-up**

| # | Type | Item | Dose | Show |
|---|---|---|---|---|
| 1 | Fixed | Wrist circles | 10 reps (each direction) | Always |
| 2 | Fixed | Arm swings | 10 reps | Always |
| 3 | Fixed | Side-lying external rotation (light) | 12–15 reps per side (light) | Always |
| 4 | Cue | Ramp-up: one light set ×10 on the first curl. | — | Always |

**Main**

| # | Type | Item | Dose | Show |
|---|---|---|---|---|
| 1 | Slot | **Biceps** (Stage 1: Dumbbell curl) | from stage (S1: 3 × 10–12) | Always |
| 2 | Slot | **Triceps — outer heads** (Stage 1: Straight-bar cable pushdown) | from stage (S1: 3 × 10–12) | Always |
| 3 | Slot | **Brachialis & forearm** (Stage 1: Hammer curl) | from stage (S1: 2 × 12–15) | Always |
| 4 | Slot | **Triceps — long head** (Stage 1: Overhead dumbbell extension) | from stage (S1: 2 × 12–15) | Always |

**Cool-down**

| # | Type | Item | Dose | Show |
|---|---|---|---|---|
| 1 | Fixed | Reverse-palm forearm / biceps stretch | 3–5 breaths | Always |
| 2 | Fixed | Child's pose triceps stretch | 3–5 breaths | Always |
| 3 | Fixed | Wrist extensions (light) | 2 × 10 (light) | Always |
| 4 | Fixed | Wall slides | 2 × 10–15 | `ROUNDED_SHOULDERS` |
| 5 | Fixed | Chin tucks | 15 reps (sitting against a wall) | `FORWARD_HEAD` |
| 6 | Fixed | Kneeling hip flexor stretch | 10 breaths per side (pelvis tucked) | `LOWER_BACK_ARCH` |

---

## Changes from the Beginner 5-Day Plan (v1)

- **Chest day now trains all 3 parts.** The old plan had two flat presses and no upper chest; the upper-chest slot starts with the incline machine press (research addition).
- **Back day:** same 3 beginner exercises, now as slots: width, thickness, lower lats.
- **Leg curl is the seated version from Stage 1** (research: seated grows the hamstrings more than lying).
- **Prayer stretch merged with "thoracic extension on a bench"**, the same movement under one ID.
- **"Rotator cuff external rotation (light)"** is the side-lying external rotation exercise, at a lighter dose.
- **Duplicate rule changed to "same section"**, so a move can appear in both the warm-up and the cool-down (e.g. dislocates on chest day for rounded shoulders).
