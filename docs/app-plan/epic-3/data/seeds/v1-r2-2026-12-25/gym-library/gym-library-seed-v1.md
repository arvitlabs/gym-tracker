# Gym Tracker — Gym Library Seed Data (v1)

Dec 25, 2026 · revision 2 of the Dec 7 seed · reusable content: muscles, exercises, tracks & stages, flags. **Not tied to any plan** — every plan template (5-day now, 4-day later) points into this library.

**Companion file:** `gym-library-seed-v1.json` (same data, ready to load).

**Counts:** 6 muscles · 20 muscle parts · 44 strength exercises · 44 warm-up / cool-down exercises · 20 gym tracks · 45 stages · 3 flags

**Built from** the project's final docs (Exercise Library, Mobility & Injury Prevention). Research filled gaps only; those spots are marked.

---

## 1. Muscles and their parts

Each part is a fixed slot in the plan and has exactly one gym track.

### Chest

| Part ID | Part | What it is / how it's trained |
|---|---|---|
| `CHEST_UPPER` | Upper chest | Clavicular head, just below the collarbone. Best trained with incline pressing (bench 1–2 notches up, up to 30–45°). |
| `CHEST_MID` | Mid chest | Sternal head, the largest part. Best trained with flat pressing. |
| `CHEST_LOWER_OUTER` | Lower / outer chest | Lower and outer fibres. Best trained with flys that load the deep stretch. |

### Back

| Part ID | Part | What it is / how it's trained |
|---|---|---|
| `BACK_LATS_UPPER` | Lats — width | Upper and mid lats that make the back wide. Wide vertical pulls, then high-to-low rows with the elbow sweeping to the hip. |
| `BACK_MID` | Mid back — thickness | Mid traps, rhomboids and teres. Horizontal rows with the shoulder blades opening fully and squeezing together. |
| `BACK_LATS_LOWER` | Lats — lower | Lower lat fibres. Narrow or neutral-grip pulls driving the elbows down toward the hips. |

### Legs

| Part ID | Part | What it is / how it's trained |
|---|---|---|
| `LEGS_QUADS` | Quads — squat pattern | Front of the thigh (plus glutes and adductors). Leg press, goblet squat, barbell squat. |
| `LEGS_HAM_KNEE` | Hamstrings — knee flexion | Hamstrings trained by bending the knee. Seated leg curl grows them more than lying (hip flexed = longer muscle). |
| `LEGS_HAM_HINGE` | Hamstrings — hip hinge | Hamstrings and glutes trained by hinging at the hip (Romanian deadlift). |
| `LEGS_GLUTES` | Glutes | Gluteus maximus, trained hardest in the squeezed (hips extended) position by hip thrusts. |
| `LEGS_CALVES` | Calves | Gastrocnemius and soleus. Standing (straight-knee) calf raises grow the calves far more than seated. |

### Shoulders

| Part ID | Part | What it is / how it's trained |
|---|---|---|
| `SHOULDERS_FRONT` | Front delts | Front of the shoulder. Overhead pressing. |
| `SHOULDERS_SIDE` | Side delts | Side of the shoulder; gives width. Lateral raises. |
| `SHOULDERS_REAR` | Rear delts | Back of the shoulder; helps posture. Reverse flys. |

### Arms

| Part ID | Part | What it is / how it's trained |
|---|---|---|
| `ARMS_BICEPS` | Biceps | Front of the upper arm. Curls, ideally with the arm behind the body for a deeper stretch. |
| `ARMS_BRACHIALIS` | Brachialis & forearm | Muscle under the biceps plus the forearm. Neutral-grip (hammer) curls; easier on the elbows. |
| `ARMS_TRICEPS` | Triceps — outer heads | Lateral and medial heads (the horseshoe). Pushdowns. |
| `ARMS_TRICEPS_LONG` | Triceps — long head | Biggest triceps head; crosses the shoulder, so overhead work stretches and grows it most. |

### Abs & core

| Part ID | Part | What it is / how it's trained |
|---|---|---|
| `ABS_UPPER` | Upper abs | Rectus abdominis, trained by curling the ribcage toward the pelvis (crunch pattern). |
| `ABS_LOWER` | Lower abs | Rectus abdominis, trained by curling the pelvis toward the ribcage (reverse crunch pattern). |

`homeFallback` is left empty for every part; it gets filled when home tracks are built.

---

## 2. Strength exercises

Fields per exercise: ID, equipment, target type, primary / secondary muscle parts, how to do it, mistakes.

### Chest

**Incline machine press** — `INCLINE_MACHINE_PRESS`
- MuscleWiki: Pending exact match · NEEDS_REVIEW
- Reference review: Found Machine Plate Loaded Incline Chest Press. Confirm this plate-loaded setup matches the intended starter machine. Selectorized equipment is not established by this page.
- Equipment: MACHINE · Target type: WEIGHT_REPS
- Primary: Upper chest · Secondary: Front delts, Triceps — outer heads
- How to: (1) Set the seat so the handles start level with your upper chest, just below the collarbone. (2) Back and shoulder blades flat against the pad, shoulders down. (3) Press up and slightly in without locking the elbows hard. (4) Lower slowly until you feel a stretch across the upper chest.
- Mistakes: Seat too low, so the handles start above the shoulders and it turns into a shoulder press.; Shoulders shrugging up or rolling forward.; Bouncing out of the bottom.
- Source: *Research addition (incline pressing targets the clavicular head; machines grow muscle as well as free weights). No incline machine? Use a Smith-machine incline press or a light low-incline dumbbell press.*

**Machine chest press** — `MACHINE_CHEST_PRESS`
- MuscleWiki: [Machine Chest Press](https://musclewiki.com/exercise/machine-chest-press) · MATCHED
- Reference review: Saved library match fits the selected exercise. Reference page text rechecked.
- Equipment: MACHINE · Target type: WEIGHT_REPS
- Primary: Mid chest · Secondary: Front delts, Triceps — outer heads
- How to: (1) Set the seat so the handles line up with mid-chest. (2) Shoulder blades back and down. (3) Press without locking the elbows hard. (4) Return slowly until you feel a chest stretch.
- Mistakes: Shoulders rolling forward at the end of the press.; Rushing the lowering.

**Flat dumbbell press** — `FLAT_DB_PRESS`
- MuscleWiki: [Dumbbell Bench Press](https://musclewiki.com/exercise/dumbbell-bench-press) · MATCHED
- Reference review: Saved library match fits the selected exercise. Reference page text rechecked.
- Equipment: DUMBBELL, BENCH · Target type: WEIGHT_REPS
- Primary: Mid chest · Secondary: Front delts, Triceps — outer heads
- How to: (1) Lie flat, feet planted, shoulder blades squeezed together. (2) Lower the dumbbells to chest level with elbows at about 45°. (3) Press up until the arms are straight.
- Mistakes: Bouncing at the bottom.; Flaring the elbows to 90°.

**Barbell bench press** — `BARBELL_BENCH_PRESS`
- MuscleWiki: [Barbell Bench Press](https://musclewiki.com/exercise/barbell-bench-press) · MATCHED
- Reference review: Saved library match fits the selected exercise. Reference page text rechecked.
- Equipment: BARBELL, BENCH · Target type: WEIGHT_REPS
- Primary: Mid chest · Secondary: Front delts, Triceps — outer heads
- How to: (1) Shoulder blades pinned back, feet driving into the floor. (2) Lower the bar to the lower chest. (3) Press up and slightly back. (4) Use a spotter or safety bars.
- Mistakes: Bouncing the bar off the chest.; Hips lifting off the bench.; Training heavy without safeties.

**Incline dumbbell press** — `INCLINE_DB_PRESS`
- MuscleWiki: [Dumbbell Incline Bench Press](https://musclewiki.com/exercise/dumbbell-incline-bench-press) · MATCHED
- Reference review: Saved library match fits the selected exercise. Reference page text rechecked.
- Equipment: DUMBBELL, BENCH · Target type: WEIGHT_REPS
- Primary: Upper chest · Secondary: Front delts, Triceps — outer heads
- How to: (1) Set the bench 1–2 notches up (up to 30–45° if your ribcage is steep). (2) Use a lighter weight than on flat and go for a deep stretch at the bottom. (3) Elbows at about 45°; press up and slightly in.
- Mistakes: Bench too steep, so the front shoulders take over.; Cutting the stretch short.

**Pec deck / machine fly** — `PEC_DECK`
- MuscleWiki: [Machine Pec Fly](https://musclewiki.com/exercise/machine-pec-fly) · MATCHED
- Reference review: Saved library match fits the selected exercise. Reference page text rechecked.
- Equipment: MACHINE · Target type: WEIGHT_REPS
- Primary: Lower / outer chest · Secondary: Mid chest
- How to: (1) Arms slightly bent, handles at chest height. (2) Bring the hands together while the chest stays up. (3) Open slowly into a stretch.
- Mistakes: Shoulders rolling forward.; Letting the weight slam back.

**Seated cable fly** — `SEATED_CABLE_FLY`
- MuscleWiki: [Cable Bench Chest Fly](https://musclewiki.com/exercise/cable-bench-chest-fly) · MATCHED_WITH_SETUP_NOTES
- Reference review: User previously accepted this bench fly reference. Seed back-pad/foam-roller setup remains a separate cue.
- Equipment: CABLE, BENCH · Target type: WEIGHT_REPS
- Primary: Lower / outer chest · Secondary: Mid chest
- How to: (1) Cables at shoulder height; sit with a pad or foam roller behind your back for a deeper stretch. (2) Squeeze the biceps toward the sides of the chest. (3) Stop the set when the shoulders start rolling forward.
- Mistakes: Turning it into a press.; Shoulders taking over at the end of the set.

### Back

**Lat pulldown, wide grip** — `LAT_PULLDOWN_WIDE`
- MuscleWiki: [Machine Pulldown](https://musclewiki.com/exercise/machine-pulldown) · MATCHED
- Reference review: Saved library match fits the selected exercise. Reference page text rechecked.
- Equipment: CABLE · Target type: WEIGHT_REPS
- Primary: Lats — width · Secondary: Mid back — thickness, Biceps
- How to: (1) Thighs locked under the pad, lean back slightly. (2) Pull the bar to the upper chest by driving the elbows down toward the hips. (3) Let the arms go fully straight at the top.
- Mistakes: Yanking with body weight.; Pulling behind the neck.

**One-arm dumbbell row (high-to-low)** — `ONE_ARM_DB_ROW`
- MuscleWiki: Pending exact match · NEEDS_REVIEW
- Reference review: Seed prescribes a high-to-low sweep toward the hip and a hand/knee support. Source describes a hand-supported row toward the chest. Confirm the intended execution before using the generic row page as its demonstration.
- Equipment: DUMBBELL, BENCH · Target type: WEIGHT_REPS
- Primary: Lats — width · Secondary: Mid back — thickness, Biceps
- How to: (1) Support one hand and knee on a bench (ideally angled slightly down). (2) Keep the elbow tight to your side and sweep it in an arc toward the hip. (3) Forearm stays vertical.
- Mistakes: Twisting the torso to move the weight.; Curling the weight with the biceps.

**Seated cable row** — `SEATED_CABLE_ROW`
- MuscleWiki: [Machine Seated Cable Row](https://musclewiki.com/exercise/machine-seated-cable-row) · MATCHED
- Reference review: Saved library match fits the selected exercise. Reference page text rechecked.
- Equipment: CABLE · Target type: WEIGHT_REPS
- Primary: Mid back — thickness · Secondary: Lats — width, Biceps
- How to: (1) Chest up, slight knee bend. (2) Pull the handle to the stomach, squeezing the shoulder blades together. (3) Let the shoulder blades open fully on the way back.
- Mistakes: Rocking the torso.; Shrugging the shoulders up.

**Chest-supported row (bench about 30°)** — `CHEST_SUPPORTED_ROW_30`
- MuscleWiki: [Dumbbell Laying Incline Row](https://musclewiki.com/exercise/dumbbell-laying-incline-row) · MATCHED
- Reference review: Saved library match fits the selected exercise. Reference page text rechecked.
- Equipment: DUMBBELL, BENCH · Target type: WEIGHT_REPS
- Primary: Mid back — thickness · Secondary: Rear delts, Biceps
- How to: (1) Lie chest-down on a bench set 2–3 notches up (about 30°). (2) Pull the elbows back at about 45° (arrow shape). (3) Let the shoulder blades open fully, then squeeze them together.
- Mistakes: Only the arms move while the shoulder blades stay still.; Using too much weight.

**Lat pulldown, close / neutral grip** — `LAT_PULLDOWN_CLOSE_NEUTRAL`
- MuscleWiki: Pending exact match · NEEDS_REVIEW
- Reference review: Seed permits close or neutral grip. Saved match is an overhand straight-bar Narrow Pulldown. Confirm the seed identity before attaching an exact link.
- Equipment: CABLE · Target type: WEIGHT_REPS
- Primary: Lats — lower · Secondary: Biceps
- How to: (1) Use a close or neutral (palms facing) grip. (2) Pull the elbows down toward the hips, chest up. (3) Arms fully straight at the top.
- Mistakes: Pulling the bar toward the chest with the biceps.; Leaning back too far.

**Neutral-grip pulldown, leaning back** — `NEUTRAL_PULLDOWN_LEAN`
- MuscleWiki: [Neutral Pulldown](https://musclewiki.com/exercise/neutral-pulldown) · MATCHED_WITH_SETUP_NOTES
- Reference review: Seed lean-back angle is a separate setup cue.
- Equipment: CABLE · Target type: WEIGHT_REPS
- Primary: Lats — lower · Secondary: Biceps
- How to: (1) Lean back about 10–15°. (2) Keep the elbows in front of you and drive them toward the hips. (3) Think 'shove the shoulders down', not 'pull with the arms'.
- Mistakes: Pulling the grip to the chest.; Shoulders creeping up toward the ears.

**Chest-supported row (bench about 60°)** — `CHEST_SUPPORTED_ROW_60` *(not in a track yet — kept for later swaps)*
- MuscleWiki: Pending exact match · NEEDS_REVIEW
- Reference review: Found Dumbbell Laying Row, but no verified 60-degree setup. The earlier flag remains.
- Equipment: DUMBBELL, BENCH · Target type: WEIGHT_REPS
- Primary: Mid back — thickness · Secondary: Rear delts
- How to: (1) Bench about 2–3 notches down from upright. (2) Elbows flared; row up and back while shrugging slightly.
- Mistakes: Turning it into an upright row.

### Legs

**Leg press** — `LEG_PRESS`
- MuscleWiki: [Machine Leg Press](https://musclewiki.com/exercise/machine-leg-press) · MATCHED
- Reference review: Saved library match fits the selected exercise. Reference page text rechecked.
- Equipment: MACHINE · Target type: WEIGHT_REPS
- Primary: Quads — squat pattern · Secondary: Glutes
- How to: (1) Feet shoulder-width, mid-platform. (2) Lower until the knees are at about 90° or deeper, as long as the lower back stays on the pad. (3) Push through the whole foot.
- Mistakes: Locking the knees out hard.; Hips lifting off the seat.

**Goblet squat** — `GOBLET_SQUAT`
- MuscleWiki: [Dumbbell Goblet Squat](https://musclewiki.com/exercise/dumbbell-goblet-squat) · MATCHED
- Reference review: Saved library match fits the selected exercise. Reference page text rechecked.
- Equipment: DUMBBELL · Target type: WEIGHT_REPS
- Primary: Quads — squat pattern · Secondary: Glutes
- How to: (1) Hold a dumbbell at the chest. (2) Sit down between the knees, chest up, heels down. (3) Go to at least thighs parallel, then drive up through the whole foot.
- Mistakes: Heels lifting (tight ankles — elevate the heels).; Knees caving in.

**Barbell back squat** — `BARBELL_SQUAT`
- MuscleWiki: [Barbell High Bar Squat](https://musclewiki.com/exercise/barbell-high-bar-squat) · MATCHED_WITH_SETUP_NOTES
- Reference review: Saved source is the high-bar variant, matching the seed upper-back bar placement.
- Equipment: BARBELL · Target type: WEIGHT_REPS
- Primary: Quads — squat pattern · Secondary: Glutes, Hamstrings — hip hinge
- How to: (1) Bar on the upper back, brace the core. (2) Sit down to at least parallel with the knees tracking over the toes. (3) Elevate the heels if depth is hard. (4) Use a rack with safety bars.
- Mistakes: Knees caving in.; Losing the brace and rounding at the bottom.

**Seated leg curl** — `SEATED_LEG_CURL`
- MuscleWiki: [Seated Leg Curl](https://musclewiki.com/exercise/seated-leg-curl) · MATCHED
- Reference review: Saved library match fits the selected exercise. Reference page text rechecked.
- Equipment: MACHINE · Target type: WEIGHT_REPS
- Primary: Hamstrings — knee flexion · Secondary: —
- How to: (1) Lock the thigh pad down, pad just above the heels. (2) Lean slightly forward from the hips for a deeper hamstring stretch. (3) Curl fully, then lower slowly to almost straight.
- Mistakes: Hips sliding forward off the seat.; Short range at the top (stretched) end.

**Dumbbell Romanian deadlift** — `DB_RDL`
- MuscleWiki: [Dumbbell Romanian Deadlift](https://musclewiki.com/exercise/dumbbell-romanian-deadlift) · MATCHED
- Reference review: Saved library match fits the selected exercise. Reference page text rechecked.
- Equipment: DUMBBELL · Target type: WEIGHT_REPS
- Primary: Hamstrings — hip hinge · Secondary: Glutes
- How to: (1) Dumbbells in front of the thighs, soft knees. (2) Push the hips back while the dumbbells slide down the legs, back flat, until you feel a hamstring stretch (about mid-shin). (3) Stand up by driving the hips forward.
- Mistakes: Rounding the back.; Turning it into a squat.

**Barbell Romanian deadlift** — `BARBELL_RDL`
- MuscleWiki: [Barbell Romanian Deadlift](https://musclewiki.com/exercise/barbell-romanian-deadlift) · MATCHED
- Reference review: Saved library match fits the selected exercise. Reference page text rechecked.
- Equipment: BARBELL · Target type: WEIGHT_REPS
- Primary: Hamstrings — hip hinge · Secondary: Glutes
- How to: (1) Same hinge as the dumbbell version. (2) Bar stays touching the legs. (3) Stop when the hamstrings are fully stretched.
- Mistakes: Rounding the back.; Bar drifting away from the legs.

**Dumbbell hip thrust** — `HIP_THRUST`
- MuscleWiki: [Dumbbell Hip Thrust](https://musclewiki.com/exercise/dumbbell-hip-thrust) · MATCHED
- Reference review: Saved library match fits the selected exercise. Reference page text rechecked.
- Equipment: DUMBBELL, BENCH · Target type: WEIGHT_REPS
- Primary: Glutes · Secondary: Hamstrings — hip hinge
- How to: (1) Rest your upper back on a stable bench and hold a dumbbell securely across your hips. (2) Plant your feet so the shins are approximately vertical at the top. (3) Lift your hips with your chin tucked, pause briefly, and lower under control.
- Mistakes: Arching the lower back at the top (belly button highest point).; Feet too close (quads take over) or too far (hamstrings take over).

**Barbell hip thrust** — `BARBELL_HIP_THRUST`
- MuscleWiki: [Barbell Hip Thrust](https://musclewiki.com/exercise/barbell-hip-thrust) · MATCHED
- Reference review: Saved library match fits the selected exercise. Reference page text rechecked.
- Equipment: BARBELL, BENCH · Target type: WEIGHT_REPS
- Primary: Glutes · Secondary: Hamstrings — hip hinge
- How to: (1) Same setup as the hip thrust, with a padded barbell across the hips. (2) Straight line from head to knees at the top; squeeze 1 s.
- Mistakes: Arching the lower back.; Bar rolling toward the stomach.

**Standing calf raise on a step** — `STANDING_CALF_RAISE`
- MuscleWiki: [Calf Raises](https://musclewiki.com/exercise/calf-raises) · MATCHED
- Reference review: Saved library match fits the selected exercise. Reference page text rechecked.
- Equipment: STEP · Target type: WEIGHT_REPS
- Primary: Calves · Secondary: —
- How to: (1) Place the balls of both feet on a stable step, with heels free to move. Use a support for balance. (2) Keep your knees straight without forcing them backward. Lower your heels under control to a comfortable stretch. (3) Press through the balls of your feet to lift your heels, pause, and lower slowly.
- Mistakes: Bouncing.; Short range.

**Leg extension** — `LEG_EXTENSION` *(not in a track yet — kept for later swaps)*
- MuscleWiki: [Machine Leg Extension](https://musclewiki.com/exercise/machine-leg-extension) · MATCHED
- Reference review: Saved library match fits the selected exercise. Reference page text rechecked.
- Equipment: MACHINE · Target type: WEIGHT_REPS
- Primary: Quads — squat pattern · Secondary: —
- How to: (1) Lean back if the machine allows (more stretch on the front of the thigh). (2) Extend to full lockout, lower slowly.
- Mistakes: Swinging the weight.

**Walking lunge** — `WALKING_LUNGE` *(not in a track yet — kept for later swaps)*
- MuscleWiki: [Dumbbell Forward Lunge](https://musclewiki.com/exercise/dumbbell-forward-lunge) · RELATED_REFERENCE_ACCEPTED
- Reference review: User previously accepted this related source. It returns to start rather than walking. Found Walking Lunge (lunge-walking), but it is bodyweight and does not verify the seed dumbbell load.
- Equipment: DUMBBELL · Target type: WEIGHT_REPS
- Primary: Quads — squat pattern · Secondary: Glutes
- How to: (1) Long step; back knee almost touches the floor. (2) Slight forward lean for more glutes.
- Mistakes: Short steps.; Front knee caving in.

**Glute-dominant step-down** — `GLUTE_STEP_DOWN` *(not in a track yet — kept for later swaps)*
- MuscleWiki: Pending exact match · NEEDS_REVIEW
- Reference review: Found Bodyweight Curtsy Step Down, which crosses the free leg behind the body. Seed uses a loaded straight step-down. No exact match established.
- Equipment: DUMBBELL, BENCH · Target type: WEIGHT_REPS
- Primary: Glutes · Secondary: Quads — squat pattern
- How to: (1) Stand on a bench at a height where the front thigh is parallel at the bottom. (2) Hold the weight in the opposite hand; lower the free leg slowly. (3) Keep the knee from drifting far forward.
- Mistakes: Pushing off the floor with the lower leg.

### Shoulders

**Machine shoulder press** — `MACHINE_SHOULDER_PRESS`
- MuscleWiki: [Machine Overhand Overhead Press](https://musclewiki.com/exercise/machine-overhand-overhead-press) · MATCHED_WITH_SETUP_NOTES
- Reference review: Source uses overhand grip.
- Equipment: MACHINE · Target type: WEIGHT_REPS
- Primary: Front delts · Secondary: Side delts, Triceps — outer heads
- How to: (1) Handles start at about chin level, back against the pad. (2) Press overhead without arching the back.
- Mistakes: Arching the lower back.; Half reps at the bottom.

**Seated dumbbell shoulder press** — `SEATED_DB_SHOULDER_PRESS`
- MuscleWiki: [Dumbbell Seated Overhead Press](https://musclewiki.com/exercise/dumbbell-seated-overhead-press) · MATCHED
- Reference review: Saved library match fits the selected exercise. Reference page text rechecked.
- Equipment: DUMBBELL, BENCH · Target type: WEIGHT_REPS
- Primary: Front delts · Secondary: Side delts, Triceps — outer heads
- How to: (1) Bench 1–2 notches below upright. (2) Elbows flare slightly as you press; tuck them on the way down.
- Mistakes: Arching the back.; Dumbbells drifting forward.

**Dumbbell lateral raise** — `DB_LATERAL_RAISE`
- MuscleWiki: [Dumbbell Lateral Raise](https://musclewiki.com/exercise/dumbbell-lateral-raise) · MATCHED
- Reference review: Saved library match fits the selected exercise. Reference page text rechecked.
- Equipment: DUMBBELL · Target type: WEIGHT_REPS
- Primary: Side delts · Secondary: —
- How to: (1) Slight elbow bend. (2) Raise the arms out to the sides up to shoulder height, leading with the elbows. (3) Lower slowly.
- Mistakes: Swinging.; Shrugging.; Going too heavy.

**Cable lateral raise** — `CABLE_LATERAL_RAISE`
- MuscleWiki: [Cable Low Single Arm Lateral Raise](https://musclewiki.com/exercise/cable-low-single-arm-lateral-raise) · MATCHED_WITH_SETUP_NOTES
- Reference review: User accepted low single-arm source. Keep behind-body start as a separate seed setup cue.
- Equipment: CABLE · Target type: WEIGHT_REPS
- Primary: Side delts · Secondary: —
- How to: (1) Cable set slightly above the floor; the arm starts behind the body. (2) Raise out to shoulder height and lower slowly. (3) Add weight once all sets reach 15.
- Mistakes: Turning the body to cheat the weight up.

**Reverse pec deck** — `REVERSE_PEC_DECK`
- MuscleWiki: [Machine Reverse Fly](https://musclewiki.com/exercise/machine-reverse-fly) · MATCHED
- Reference review: Saved library match fits the selected exercise. Reference page text rechecked.
- Equipment: MACHINE · Target type: WEIGHT_REPS
- Primary: Rear delts · Secondary: Mid back — thickness
- How to: (1) Face the pad, arms straight ahead. (2) Sweep the arms back and out to shoulder level.
- Mistakes: Squeezing the shoulder blades hard — let the rear shoulders do the work.

**Reverse cable fly** — `REVERSE_CABLE_FLY`
- MuscleWiki: [Cable High Reverse Fly](https://musclewiki.com/exercise/cable-high-reverse-fly) · MATCHED_WITH_SETUP_NOTES
- Reference review: Saved source is the high-cable variation. Seed bilateral execution needs the same height and setup.
- Equipment: CABLE · Target type: WEIGHT_REPS
- Primary: Rear delts · Secondary: Mid back — thickness
- How to: (1) Cables slightly above shoulder height. (2) Cross the arms to grab the opposite handles; let the arms cross at the start for a deeper stretch. (3) Sweep out wide.
- Mistakes: Bending the elbows into a row.

### Arms

**Dumbbell curl** — `DB_CURL`
- MuscleWiki: [Dumbbell Twisting Curl](https://musclewiki.com/exercise/dumbbell-twisting-curl) · MATCHED
- Reference review: Saved library match fits the selected exercise. Reference page text rechecked.
- Equipment: DUMBBELL · Target type: WEIGHT_REPS
- Primary: Biceps · Secondary: Brachialis & forearm
- How to: (1) Elbows pinned to the sides. (2) Curl up while turning the palms up; lower fully.
- Mistakes: Swinging the body.; Elbows drifting forward.

**Lying incline dumbbell curl** — `LYING_INCLINE_DB_CURL`
- MuscleWiki: [Dumbbell Incline Curl](https://musclewiki.com/exercise/dumbbell-incline-curl) · MATCHED
- Reference review: Saved library match fits the selected exercise. Reference page text rechecked.
- Equipment: DUMBBELL, BENCH · Target type: WEIGHT_REPS
- Primary: Biceps · Secondary: —
- How to: (1) Lie back on an incline bench so the arms hang behind the body. (2) Curl without the elbows moving forward; the bottom (stretch) is the hardest part.
- Mistakes: Elbows swinging forward.; Cutting the bottom range short.

**Behind-the-body cable curl** — `BEHIND_BODY_CABLE_CURL`
- MuscleWiki: [Cable Single Arm Bayesian Curl](https://musclewiki.com/exercise/cable-single-arm-bayesian-curl) · MATCHED
- Reference review: Saved library match fits the selected exercise. Reference page text rechecked.
- Equipment: CABLE · Target type: WEIGHT_REPS
- Primary: Biceps · Secondary: —
- How to: (1) Face away from a low cable so the arm starts behind the body. (2) Curl without letting the elbow drift forward.
- Mistakes: Leaning forward to shorten the stretch.

**Reverse preacher curl** — `REVERSE_PREACHER_CURL` *(not in a track yet — kept for later swaps)*
- MuscleWiki: [EZ Bar Reverse Preacher Curl](https://musclewiki.com/exercise/ez-bar-reverse-preacher-curl) · MATCHED_WITH_SETUP_NOTES
- Reference review: Source specifically uses EZ-bar and overhand grip.
- Equipment: DUMBBELL, BENCH · Target type: WEIGHT_REPS
- Primary: Biceps · Secondary: —
- How to: (1) Arm over the back of an incline bench so the upper arm is behind the body. (2) Curl slowly through full range.
- Mistakes: Partial reps.

**Hammer curl** — `HAMMER_CURL`
- MuscleWiki: [Dumbbell Hammer Curl](https://musclewiki.com/exercise/dumbbell-hammer-curl) · MATCHED
- Reference review: Saved library match fits the selected exercise. Reference page text rechecked.
- Equipment: DUMBBELL · Target type: WEIGHT_REPS
- Primary: Brachialis & forearm · Secondary: Biceps
- How to: (1) Palms facing each other, elbows pinned. (2) Curl up and lower fully.
- Mistakes: Swinging.; Bent wrists.

**Straight-bar cable pushdown** — `CABLE_PUSHDOWN`
- MuscleWiki: [Cable Bar Pushdown](https://musclewiki.com/exercise/cable-bar-pushdown) · MATCHED
- Reference review: Saved library match fits the selected exercise. Reference page text rechecked.
- Equipment: CABLE · Target type: WEIGHT_REPS
- Primary: Triceps — outer heads · Secondary: —
- How to: (1) Attach a straight bar to the high pulley and hold it with an overhand grip. (2) Keep your upper arms beside your torso and extend the elbows to press the bar downward. (3) Return slowly with your elbows in place.
- Mistakes: Elbows drifting forward.; Leaning over the weight.

**Overhead dumbbell extension** — `OVERHEAD_DB_EXTENSION`
- MuscleWiki: [Dumbbell Overhead Tricep Extension](https://musclewiki.com/exercise/dumbbell-overhead-tricep-extension) · MATCHED
- Reference review: Saved library match fits the selected exercise. Reference page text rechecked.
- Equipment: DUMBBELL · Target type: WEIGHT_REPS
- Primary: Triceps — long head · Secondary: Triceps — outer heads
- How to: (1) Hold one dumbbell overhead with both hands. (2) Lower it behind the head with the elbows pointing up, then extend.
- Mistakes: Elbows flaring wide.; Arching the back.

**Rope overhead cable triceps extension** — `OVERHEAD_CABLE_EXTENSION`
- MuscleWiki: [Cable Rope Overhead Tricep Extension](https://musclewiki.com/exercise/cable-rope-overhead-tricep-extension) · MATCHED
- Reference review: Saved library match fits the selected exercise. Reference page text rechecked.
- Equipment: CABLE · Target type: WEIGHT_REPS
- Primary: Triceps — long head · Secondary: Triceps — outer heads
- How to: (1) Use a rope on the low pulley, face away from the station, and bring your hands behind your head. (2) Keep your elbows directed upward while extending them to move your hands overhead. (3) Return under control without forcing an uncomfortable range.
- Mistakes: Elbow pain — change the angle or handle.; Short range.

### Abs & core

**Crunch** — `CRUNCH`
- MuscleWiki: [Crunches](https://musclewiki.com/exercise/crunches) · MATCHED
- Reference review: Saved library match fits the selected exercise. Reference page text rechecked.
- Equipment: NONE · Target type: REPS
- Primary: Upper abs · Secondary: —
- How to: (1) Curl the ribcage toward the pelvis ('C' shape) until the shoulder blades just leave the floor. (2) Lower slowly.
- Mistakes: Pulling on the neck.; Sitting all the way up (hip flexors take over).

**Rope cable crunch** — `ROPE_CABLE_CRUNCH`
- MuscleWiki: [Cable Rope Kneeling Crunch](https://musclewiki.com/exercise/cable-rope-kneeling-crunch) · MATCHED_WITH_SETUP_NOTES
- Reference review: User confirmed kneeling. Source moves hips, while seed fixes hips. Exercise identity accepted, source coaching difference remains for review.
- Equipment: CABLE · Target type: WEIGHT_REPS
- Primary: Upper abs · Secondary: —
- How to: (1) Kneel facing the cable, rope by the ears, hips locked at 90°. (2) Fold the chest toward the pelvis by rounding the spine. (3) Add weight at 3×12.
- Mistakes: Hips swinging back to the heels.; Pulling with the arms.

**Reverse crunch (knees tucked)** — `REVERSE_CRUNCH`
- MuscleWiki: Pending exact match · NO_EXACT_MATCH_FOUND
- Reference review: MuscleWiki Reverse Crunch describes a seated V-position movement. Smith Machine Reverse Crunch Hip Raise adds equipment. Neither verifies the lying tucked-knee hip curl.
- Equipment: NONE · Target type: REPS
- Primary: Lower abs · Secondary: —
- How to: (1) On your back, knees tucked toward the chest. (2) Curl the hips up off the floor toward the chest ('C' shape). (3) Lower slowly.
- Mistakes: Swinging the legs.; Keeping the back flat (hip flexors do the work).

**Reverse crunch (legs straighter)** — `REVERSE_CRUNCH_EXTENDED`
- MuscleWiki: Pending exact match · NO_EXACT_MATCH_FOUND
- Reference review: Searched the lying reverse-crunch family. No exact straighter-leg hip-curl reference established.
- Equipment: NONE, BENCH · Target type: REPS
- Primary: Lower abs · Secondary: —
- How to: (1) Same movement on a bench; straighten the legs more over time to make it harder.
- Mistakes: Swinging.

---

## 3. Warm-up and cool-down exercises

Every move used in the 5-day plan's warm-up, cool-down and flagged main rows. Equipment tags let the app hide or swap moves at home later.

| ID | Exercise | Kind | Target type | Equipment | Area | How to | Mistakes |
|---|---|---|---|---|---|---|---|
| `ARM_CIRCLES` | Arm circles / scapular reaches | WARMUP | REPS | NONE | Shoulders | Arms out in front; move the shoulder blades forward as you reach forward and back as you pull back. | Arching the lower back. |
| `ARM_SWINGS` | Arm swings | WARMUP | REPS | NONE | Shoulders | Swing the arms through a big range; let the shoulder blades move up, forward, down and back. | Small, stiff swings. |
| `TORSO_ROTATIONS` | Torso rotations | WARMUP | REPS_PER_SIDE | NONE | Upper and lower back | Rotate through the upper and lower back, not just the hips. | Turning only from the hips. |
| `WRIST_CIRCLES` | Wrist circles | WARMUP | REPS | NONE | Wrists | Palms together, circle the wrists in both directions. | — |
| `SHOULDER_DISLOCATES` | Shoulder dislocates (band or stick) | MOBILITY | REPS | BAND | Chest, shoulders | Very wide overhand grip on a band, broomstick or bed sheet, arms straight. Bring it from the front, overhead, to behind the back and return. Narrow the grip over time. | Bending the elbows.; Arching the lower back. |
| `BAND_PULL_APARTS` | Band pull-aparts | WARMUP | REPS | BAND | Rear shoulders, upper back | Arms straight in front; pull the band apart to the chest with a reverse-fly motion. | Shrugging.; Arching the lower back. |
| `SIDE_LYING_ER` | Side-lying external rotation (light) | WARMUP | REPS_PER_SIDE | DUMBBELL | Rotator cuff | Lie on your side, top elbow pinned to the waist at 90°, light dumbbell. Rotate the forearm up toward the ceiling and lower slowly. | Elbow drifting away from the side.; Going heavy. |
| `FULL_CAN` | Full can raise | WARMUP | REPS | DUMBBELL | Rotator cuff (supraspinatus) | Standing, light dumbbells, thumbs up. Raise the arms to shoulder height about 30° forward of the sides, traps down. | Shrugging.; Going above shoulder height. |
| `ER_PRESS` | External rotation press | WARMUP | REPS | DUMBBELL | Rotator cuff | Elbows at shoulder height, forearms up (90/90), light dumbbells. Press overhead, then reverse back to 90/90. | Elbows dropping below shoulder height. |
| `FOAM_ROLLER_THORACIC_EXT` | Foam roller thoracic extension | MOBILITY | BREATHS | FOAM_ROLLER | Mid / upper back | Roller across the mid-back, hips up, roll up and down. Sit down, hands behind the head, extend back over the roller as you exhale. Move the roller lower and repeat. | Arching from the lower back instead of the upper back. |
| `WALL_SLIDES` | Wall slides | MOBILITY | REPS | NONE | Lower traps, upper back | Heels, butt, upper back, arms and hands on the wall. Brace the abs to flatten the lower back, pull the shoulders down. Slide the arms up and down without losing contact. Too hard? Step the feet further from the wall. | Lower back leaving the wall.; Shrugging. |
| `CAT_COW` | Cat-cow | MOBILITY | TIME | NONE | Spine | On all fours: round the back up and tuck the head while breathing in, reverse while breathing out. | Rushing. |
| `EASY_CYCLING` | Easy cycling | CARDIO | TIME | BIKE | Legs (warm-up / cool-down) | Easy pace, about 50–60% of max heart rate (you can talk). | Going hard — it should be easy. |
| `LEG_SWINGS_FRONT_BACK` | Leg swings, front–back | WARMUP | REPS_PER_SIDE | NONE | Hips, hamstrings | Hold a support, core tight, swing one leg front and back as far as it goes. | Arching the back. |
| `LEG_SWINGS_SIDE` | Leg swings, side to side | WARMUP | REPS_PER_SIDE | NONE | Hips, adductors | Hold a support, swing one leg across the body and out to the side. | — |
| `DEEP_SQUAT_HOLD` | Deep squat hold | WARMUP | TIME | NONE | Hips, ankles | Squat deep with hands on the feet and chest up; hold a support if needed. | Heels lifting. |
| `SPIDERMAN_LUNGE` | Spiderman lunge | WARMUP | REPS_PER_SIDE | NONE | Hips, hip flexors | From a push-up position, bring one foot beside the hand, push the hips forward, hold 1 s. | Hips staying high. |
| `KNEE_TO_WALL_ANKLE` | Knee-to-wall ankle rocks | WARMUP | REPS_PER_SIDE | NONE | Ankles | Face a wall, one foot forward; rock the knee toward the wall with the heel down. Further from the wall = harder. | Heel lifting.; Knee caving in. |
| `PELVIC_TILT_LYING` | Pelvic tilt drill (lying) | MOBILITY | REPS | NONE | Pelvis control | On your back, knees up: flatten the lower back into the floor (posterior tilt), then release. | Lifting the hips off the floor. |
| `PELVIC_TILT_STANDING` | Pelvic tilt drill (standing) | MOBILITY | REPS | NONE | Pelvis control | Standing, brace the abs and squeeze the glutes to tuck the pelvis, then release. | Bending the knees to fake it. |
| `YWT_RAISES` | Y-W-T raises | MOBILITY | REPS | NONE | Lower traps, rear shoulders | Face down, lift the arms in a Y, then W, then T shape; hands don't touch the floor during the set. | Lifting with the lower back. |
| `RKC_PLANK` | RKC plank | MOBILITY | TIME | NONE | Abs, glutes | Plank with hands interlocked, feet slightly wide. Draw the belly button in and squeeze the glutes hard (posterior tilt). Hold only while the form holds. | Lower back sagging.; Holding the breath. |
| `BIRD_DOG` | Bird dog | MOBILITY | REPS_PER_SIDE | NONE | Back stability | On all fours, back flat; extend the opposite arm and leg until level with the body, hold 2–3 s. Return slowly without the hips rotating. | Hips rotating.; Lower back arching. |
| `WALL_PEC_STRETCH` | Wall pec stretch | STRETCH | REPS_PER_SIDE | NONE | Chest | Elbow at 90° against a wall or door frame, core braced. Lunge forward gently until you feel a chest stretch; slide the arm up and down. | Forcing the stretch. |
| `THORACIC_EXT_BENCH` | Thoracic extension on a bench (prayer stretch) | STRETCH | REPS | BENCH | Mid back, lats | Elbows on a bench or couch, hands together. Sit the hips back to the heels while dropping the chest; pause 2 s and breathe. | Bending the lower back instead of the upper back. |
| `COBRA` | Cobra stretch | STRETCH | BREATHS | NONE | Abs, front of the body | Lie face down, press the chest up with the hips on the floor; glutes squeezed. | Cranking the lower back. |
| `PRONE_Y_RAISE` | Prone Y raise | MOBILITY | REPS | NONE | Lower traps | Face down (floor, couch or incline bench), arms in a wide Y, thumbs up. Pull the shoulders down and raise the arms to head height; hold 1–2 s. | Arching the lower back.; Poking the head forward. |
| `SCM_STRETCH` | SCM neck stretch | STRETCH | TIME_PER_SIDE | NONE | Front of the neck | Sit or stand tall. To stretch the left side: left hand on the upper chest, turn the head right, then tilt it back. | Jerky movements. |
| `SCALENE_STRETCH` | Scalene stretch | STRETCH | TIME_PER_SIDE | NONE | Side / front of the neck | To stretch the left side: left hand on the chest, right ear to right shoulder, turn the head left, chin up. | Forcing the range. |
| `CHIN_TUCKS` | Chin tucks | MOBILITY | REPS | NONE | Deep neck flexors | Lying, sitting or against a wall: tuck the chin straight back into a 'double chin', hold 1–2 s. | Tilting the head down instead of back. |
| `SUBOCCIPITAL_RELEASE` | Suboccipital ball release | STRETCH | BREATHS | BALL | Base of the skull | Lie on your back with a tennis or lacrosse ball under one side of the base of the skull; nod slowly. | Too much pressure. |
| `CHILDS_POSE` | Child's pose (lat stretch) | STRETCH | BREATHS | NONE | Lower back, lats | Knees wide, toes together, sit back with the arms reaching forward. | — |
| `THREAD_THE_NEEDLE` | Thread the needle | STRETCH | BREATHS | NONE | Upper back, rear shoulders | On all fours, slide one arm under the body, shoulder to the floor; reach the other arm forward. | — |
| `DOWNWARD_DOG` | Downward dog | STRETCH | BREATHS | NONE | Calves, hamstrings, back | Hips high, press the floor away; keep the back flat and bend the knees if needed. | Rounding the back to get the heels down. |
| `KNEELING_HIP_FLEXOR` | Kneeling hip flexor stretch | STRETCH | TIME_PER_SIDE | NONE | Hip flexors | Half-kneeling, both knees at 90°. Brace the abs and tuck the pelvis; shift forward gently while keeping the tuck. | Arching the lower back instead of tucking. |
| `HALF_SPLIT` | Half-split hamstring stretch | STRETCH | BREATHS | NONE | Hamstrings | From a lunge, sit the hips back over the back knee, front leg straight with the toes up, hips square. | Rounding hard through the back. |
| `PIGEON` | Pigeon stretch | STRETCH | TIME_PER_SIDE | NONE | Hips, glutes | Front shin across the body, back leg straight behind; sink the hips down. | Knee pain — back off. |
| `NINETY_NINETY` | 90/90 drill | MOBILITY | REPS_PER_SIDE | NONE | Hip rotation | Sit with both knees bent at 90° (one in front, one to the side), torso tall; rotate the knees to switch sides. | Leaning back heavily on the hands. |
| `COUCH_STRETCH` | Couch stretch | STRETCH | BREATHS | BENCH | Front of the thigh (rectus femoris) | Back foot up on a bench or couch, front foot forward; brace and tuck the pelvis. | Arching the lower back. |
| `NECK_SIDE_STRETCH` | Neck side stretch | STRETCH | BREATHS | NONE | Neck, upper traps | Hold one wrist behind the back, tilt the head to the opposite side; look up and down to shift the stretch. | Pulling hard on the head. |
| `QUADRUPED_REACH` | Quadruped reach (thoracic rotation) | MOBILITY | REPS_PER_SIDE | NONE | Mid back rotation | On all fours, pillow between the knees, one hand behind the head. Rotate the elbow down (inhale), then open toward the ceiling (exhale). | Rotating from the hips. |
| `REVERSE_PALM_FOREARM` | Reverse-palm forearm / biceps stretch | STRETCH | BREATHS | NONE | Forearms, biceps | On all fours with palms flipped (fingers toward the knees), sit back gently. | Forcing it with tight forearms. |
| `CHILDS_POSE_TRICEPS` | Child's pose triceps stretch | STRETCH | BREATHS | NONE | Triceps, lats | Elbows on the floor (or blocks), hands behind the head, sit back. | — |
| `WRIST_EXTENSIONS` | Wrist extensions (light) | MOBILITY | REPS | DUMBBELL | Forearm extensors (elbow care) | Forearm on a bench or thigh, palm down, light dumbbell; lift the back of the hand up and lower slowly. | Going heavy. |

---

## 4. Gym tracks and stages

- **Beginner** starts every track at **Stage 1**.
- **Intermediate** starts at the stage shown (the first stage that uses the library's intermediate exercise).
- **Within a stage:** add the smallest weight step when every set hits the top of the range for 2 sessions in a row.
- **Move to the next stage** (user taps it) when the move-on rule is met: all sets at the top of the range for 2 sessions in a row, after at least **6 weeks** (compound lifts) or **4 weeks** (isolation) on that stage. The last stage has no move-on rule.

### Chest

**Upper chest** — `CHEST_UPPER_GYM` · beginner start: Stage 1 · intermediate start: Stage 2

| Stage | Exercise | Sets × reps | Rest | Effort | Move on after | Notes |
|---|---|---|---|---|---|---|
| 1 | Incline machine press | 3 × 10–12 | 2 min | Stop with 2–3 good reps left | 6+ weeks |  |
| 2 | Incline dumbbell press | 3 × 10–12 | 2 min | Stop with 2–3 good reps left | 6+ weeks | Low incline, lighter weight, full stretch. |
| 3 | Incline dumbbell press | 3 × 8–12 | 2.5 min | Stop with 0–2 reps left | — (top stage) | Last set only: after the last full rep, add 3–5 half reps in the stretched position. |

**Mid chest** — `CHEST_MID_GYM` · beginner start: Stage 1 · intermediate start: Stage 3

| Stage | Exercise | Sets × reps | Rest | Effort | Move on after | Notes |
|---|---|---|---|---|---|---|
| 1 | Machine chest press | 3 × 10–12 | 2 min | Stop with 2–3 good reps left | 6+ weeks |  |
| 2 | Flat dumbbell press | 3 × 10–12 | 2 min | Stop with 2–3 good reps left | 6+ weeks |  |
| 3 | Barbell bench press | 3 × 4–6 | 3 min | Stop with 0–2 reps left | — (top stage) | Heavy; never to failure without a spotter or safeties. |

**Lower / outer chest** — `CHEST_LOWER_OUTER_GYM` · beginner start: Stage 1 · intermediate start: Stage 2

| Stage | Exercise | Sets × reps | Rest | Effort | Move on after | Notes |
|---|---|---|---|---|---|---|
| 1 | Pec deck / machine fly | 2 × 12–15 | 1.5 min | Stop with 2–3 good reps left | 4+ weeks |  |
| 2 | Seated cable fly | 3 × 10–15 | 1.5 min | Stop with 0–2 reps left | 4+ weeks |  |
| 3 | Seated cable fly | 3 × 10–15 | 1.5 min | Stop with 0–2 reps left | — (top stage) | Pad behind the back for a deeper stretch. Last set only: after the last full rep, add 3–5 half reps in the stretched position. |

### Back

**Lats — width** — `BACK_LATS_UPPER_GYM` · beginner start: Stage 1 · intermediate start: Stage 2

| Stage | Exercise | Sets × reps | Rest | Effort | Move on after | Notes |
|---|---|---|---|---|---|---|
| 1 | Lat pulldown, wide grip | 3 × 10–12 | 2 min | Stop with 2–3 good reps left | 6+ weeks |  |
| 2 | One-arm dumbbell row (high-to-low) | 3 × 8–12 | 2 min | Stop with 0–2 reps left | — (top stage) | Last set only: after the last full rep, add 3–5 half reps in the stretched position. |

**Mid back — thickness** — `BACK_MID_GYM` · beginner start: Stage 1 · intermediate start: Stage 2

| Stage | Exercise | Sets × reps | Rest | Effort | Move on after | Notes |
|---|---|---|---|---|---|---|
| 1 | Seated cable row | 3 × 10–12 | 2 min | Stop with 2–3 good reps left | 6+ weeks |  |
| 2 | Chest-supported row (bench about 30°) | 3 × 8–12 | 2 min | Stop with 0–2 reps left | — (top stage) | Last set: after failure, add shoulder-blade-only squeezes. |

**Lats — lower** — `BACK_LATS_LOWER_GYM` · beginner start: Stage 1 · intermediate start: Stage 2

| Stage | Exercise | Sets × reps | Rest | Effort | Move on after | Notes |
|---|---|---|---|---|---|---|
| 1 | Lat pulldown, close / neutral grip | 2 × 10–12 | 2 min | Stop with 2–3 good reps left | 6+ weeks |  |
| 2 | Neutral-grip pulldown, leaning back | 3 × 10–15 | 2 min | Stop with 0–2 reps left | — (top stage) | Last set only: after the last full rep, add 3–5 half reps in the stretched position. |

### Legs

**Quads — squat pattern** — `LEGS_QUADS_GYM` · beginner start: Stage 1 · intermediate start: Stage 3

| Stage | Exercise | Sets × reps | Rest | Effort | Move on after | Notes |
|---|---|---|---|---|---|---|
| 1 | Leg press | 3 × 10–12 | 2 min | Stop with 2–3 good reps left | 6+ weeks |  |
| 2 | Goblet squat | 3 × 10–12 | 2 min | Stop with 2–3 good reps left | 6+ weeks | Teaches the squat pattern before the barbell. |
| 3 | Barbell back squat | 3 × 6–8 | 3 min | Stop with 0–2 reps left | — (top stage) | Never to failure; use safety bars. |

**Hamstrings — knee flexion** — `LEGS_HAM_KNEE_GYM` · beginner start: Stage 1 · intermediate start: Stage 2

| Stage | Exercise | Sets × reps | Rest | Effort | Move on after | Notes |
|---|---|---|---|---|---|---|
| 1 | Seated leg curl | 3 × 12–15 | 1.5 min | Stop with 2–3 good reps left | 4+ weeks |  |
| 2 | Seated leg curl | 3 × 10–15 | 1.5 min | Stop with 0–2 reps left | — (top stage) | Last set only: after the last full rep, add 3–5 half reps in the stretched position. |

**Hamstrings — hip hinge** — `LEGS_HAM_HINGE_GYM` · beginner start: Stage 1 · intermediate start: Stage 2

| Stage | Exercise | Sets × reps | Rest | Effort | Move on after | Notes |
|---|---|---|---|---|---|---|
| 1 | Dumbbell Romanian deadlift | 2 × 10–12 | 2 min | Stop with 2–3 good reps left | 6+ weeks |  |
| 2 | Barbell Romanian deadlift | 3 × 6–8 | 3 min | Stop with 0–2 reps left | — (top stage) | Never to failure. |

**Glutes** — `LEGS_GLUTES_GYM` · beginner start: Stage 1 · intermediate start: Stage 2

| Stage | Exercise | Sets × reps | Rest | Effort | Move on after | Notes |
|---|---|---|---|---|---|---|
| 1 | Dumbbell hip thrust | 3 × 10–15 | 1.5 min | Stop with 2–3 good reps left | 6+ weeks |  |
| 2 | Barbell hip thrust | 3 × 10–15 | 2 min | Stop with 0–2 reps left | — (top stage) |  |

**Calves** — `LEGS_CALVES_GYM` · beginner start: Stage 1 · intermediate start: Stage 2

| Stage | Exercise | Sets × reps | Rest | Effort | Move on after | Notes |
|---|---|---|---|---|---|---|
| 1 | Standing calf raise on a step | 3 × 12–15 | 1 min | Stop with 2–3 good reps left | 4+ weeks |  |
| 2 | Standing calf raise on a step | 3 × 10–15 | 1 min | Stop with 0–2 reps left | — (top stage) | Same step setup, heavier added load and 2 s bottom pause. Added-weight equipment to confirm. |

### Shoulders

**Front delts** — `SHOULDERS_FRONT_GYM` · beginner start: Stage 1 · intermediate start: Stage 2

| Stage | Exercise | Sets × reps | Rest | Effort | Move on after | Notes |
|---|---|---|---|---|---|---|
| 1 | Machine shoulder press | 3 × 10–12 | 2 min | Stop with 2–3 good reps left | 6+ weeks |  |
| 2 | Seated dumbbell shoulder press | 3 × 8–12 | 2 min | Stop with 0–2 reps left | — (top stage) |  |

**Side delts** — `SHOULDERS_SIDE_GYM` · beginner start: Stage 1 · intermediate start: Stage 2

| Stage | Exercise | Sets × reps | Rest | Effort | Move on after | Notes |
|---|---|---|---|---|---|---|
| 1 | Dumbbell lateral raise | 3 × 12–15 | 1 min | Stop with 2–3 good reps left | 4+ weeks |  |
| 2 | Cable lateral raise | 3 × 10–20 | 1 min | Stop with 0–2 reps left | — (top stage) | Add weight once all sets reach 15. |

**Rear delts** — `SHOULDERS_REAR_GYM` · beginner start: Stage 1 · intermediate start: Stage 2

| Stage | Exercise | Sets × reps | Rest | Effort | Move on after | Notes |
|---|---|---|---|---|---|---|
| 1 | Reverse pec deck | 3 × 12–15 | 1 min | Stop with 2–3 good reps left | 4+ weeks |  |
| 2 | Reverse cable fly | 3 × 10–15 | 1 min | Stop with 0–2 reps left | — (top stage) |  |

### Arms

**Biceps** — `ARMS_BICEPS_GYM` · beginner start: Stage 1 · intermediate start: Stage 2

| Stage | Exercise | Sets × reps | Rest | Effort | Move on after | Notes |
|---|---|---|---|---|---|---|
| 1 | Dumbbell curl | 3 × 10–12 | 1.5 min | Stop with 2–3 good reps left | 4+ weeks |  |
| 2 | Lying incline dumbbell curl | 3 × 8–12 | 1.5 min | Stop with 0–2 reps left | 4+ weeks |  |
| 3 | Behind-the-body cable curl | 3 × 10–15 | 1.5 min | Stop with 0–2 reps left | — (top stage) | Last set only: after the last full rep, add 3–5 half reps in the stretched position. |

**Brachialis & forearm** — `ARMS_BRACHIALIS_GYM` · beginner start: Stage 1 · intermediate start: Stage 2

| Stage | Exercise | Sets × reps | Rest | Effort | Move on after | Notes |
|---|---|---|---|---|---|---|
| 1 | Hammer curl | 2 × 12–15 | 1 min | Stop with 2–3 good reps left | 4+ weeks |  |
| 2 | Hammer curl | 3 × 10–12 | 1 min | Stop with 0–2 reps left | — (top stage) |  |

**Triceps — outer heads** — `ARMS_TRICEPS_GYM` · beginner start: Stage 1 · intermediate start: Stage 2

| Stage | Exercise | Sets × reps | Rest | Effort | Move on after | Notes |
|---|---|---|---|---|---|---|
| 1 | Straight-bar cable pushdown | 3 × 10–12 | 1.5 min | Stop with 2–3 good reps left | 4+ weeks |  |
| 2 | Straight-bar cable pushdown | 3 × 10–15 | 1.5 min | Stop with 0–2 reps left | — (top stage) |  |

**Triceps — long head** — `ARMS_TRICEPS_LONG_GYM` · beginner start: Stage 1 · intermediate start: Stage 2

| Stage | Exercise | Sets × reps | Rest | Effort | Move on after | Notes |
|---|---|---|---|---|---|---|
| 1 | Overhead dumbbell extension | 2 × 12–15 | 1 min | Stop with 2–3 good reps left | 4+ weeks |  |
| 2 | Rope overhead cable triceps extension | 3 × 10–15 | 1.5 min | Stop with 0–2 reps left | — (top stage) |  |

### Abs & core

**Upper abs** — `ABS_UPPER_GYM` · beginner start: Stage 1 · intermediate start: Stage 2

| Stage | Exercise | Sets × reps | Rest | Effort | Move on after | Notes |
|---|---|---|---|---|---|---|
| 1 | Crunch | 3 × 12–15 | 1 min | Stop with 2–3 good reps left | 4+ weeks |  |
| 2 | Rope cable crunch | 3 × 8–15 | 1 min | Stop with 0–2 reps left | — (top stage) | Add weight at 3×12. |

**Lower abs** — `ABS_LOWER_GYM` · beginner start: Stage 1 · intermediate start: Stage 2

| Stage | Exercise | Sets × reps | Rest | Effort | Move on after | Notes |
|---|---|---|---|---|---|---|
| 1 | Reverse crunch (knees tucked) | 3 × 10–15 | 1 min | Stop with 2–3 good reps left | 4+ weeks |  |
| 2 | Reverse crunch (legs straighter) | 3 × 6–12 | 1 min | Stop with 0–2 reps left | — (top stage) |  |

---

## 5. Flags

| ID | Group | Onboarding label | Meaning |
|---|---|---|---|
| `FORWARD_HEAD` | POSTURE | Forward head | Head sits in front of the shoulders; neck tension. |
| `ROUNDED_SHOULDERS` | POSTURE | Rounded shoulders | Shoulders roll forward; upper back rounds. |
| `LOWER_BACK_ARCH` | POSTURE | Lower-back arch | Pelvis tipped forward (anterior pelvic tilt); lower-back tightness. |

No flag selected ("Not sure") means the user sees only the rows marked *Always*.

---

## Notes for the schema

- **New fields used here:** `PlanTemplate.rules` (JSON), `Exercise.area` (text, for warm-up / cool-down moves), `Exercise.inTrack` (helper, can be computed).
- **Bodyweight abs stages** (crunch, reverse crunch) use target type `REPS`. In Phase 1 (weight + reps only) they can be logged with weight left empty.
- **Not in any track yet:** leg extension, walking lunge, glute step-down, chest-supported row at 60°, reverse preacher curl. They stay in the library for later slots or swaps.

## Sources

- Exercise Library (Final v1) and Mobility & Injury Prevention (Final v1) (project docs)
- Chaves et al. 2022 — flat vs 45° incline bench: clavicular head excitation higher on incline (Scand J Med Sci Sports) — https://pubmed.ncbi.nlm.nih.gov/34644424/
- Chaves et al. 2020 — incline bench gave the greatest upper-chest thickness gains in untrained men (IJES) — https://pmc.ncbi.nlm.nih.gov/articles/PMC7449336
- Haugen et al. 2023 — free weights vs machines: no difference in hypertrophy (meta-analysis) — https://pmc.ncbi.nlm.nih.gov/articles/PMC10426227/
- Maeo et al. 2021 — seated leg curl > lying leg curl for hamstring growth (+14% vs +9%) — https://pubmed.ncbi.nlm.nih.gov/33009197/
- Kinoshita, Maeo et al. 2023 — standing calf raise >> seated for gastrocnemius growth; also cites overhead > pushdown for triceps — https://pmc.ncbi.nlm.nih.gov/articles/PMC10753835
- 2-for-2 rule — load-increase heuristic recommended by NSCA and ACSM — https://www.mycg.uscg.mil/News/Article/2910464/total-force-wellness-column-guidelines-to-progress-your-physical-training-over/

### MuscleWiki reference — ARM_CIRCLES

- MuscleWiki: Pending exact match · NEEDS_REVIEW
- Reference review: Seed name combines arm circles and scapular reaches, but instructions describe forward/back shoulder-blade reaches. Forward Arm Circle uses circular arm motion. Clarify the single intended movement. Recheck found Scapular Protraction, which is closer to the written reaches. The combined arm-circle/scapular-reach name still needs clarification.

### MuscleWiki reference — ARM_SWINGS

- MuscleWiki: Pending exact match · NO_EXACT_MATCH_FOUND
- Reference review: No exact unloaded large-range shoulder swing established. Weighted kettlebell swings are different.

### MuscleWiki reference — TORSO_ROTATIONS

- MuscleWiki: Pending exact match · NO_EXACT_MATCH_FOUND
- Reference review: No exact standing torso rotation established. Bodyweight Thoracic Spine Rotation is quadruped and is a different setup.

### MuscleWiki reference — WRIST_CIRCLES

- MuscleWiki: Pending exact match · NO_EXACT_MATCH_FOUND
- Reference review: No exact palms-together wrist-circle page established.

### MuscleWiki reference — SHOULDER_DISLOCATES

- MuscleWiki: Pending exact match · NO_EXACT_MATCH_FOUND
- Reference review: Band Pull Apart does not pass the arms overhead and behind the body. No exact pass-through page established.

### MuscleWiki reference — BAND_PULL_APARTS

- MuscleWiki: [Band Pull Apart](https://musclewiki.com/exercise/band-pull-apart) · MATCHED
- Reference review: MuscleWiki page describes the same movement and equipment.

### MuscleWiki reference — SIDE_LYING_ER

- MuscleWiki: Pending exact match · NEEDS_REVIEW
- Reference review: Dumbbell External Rotation rests the elbow on the thigh/knee. Side Lying External Rotator Cuff Stretch is a stretch. Neither matches the loaded side-lying rotation.

### MuscleWiki reference — FULL_CAN

- MuscleWiki: Pending exact match · NO_EXACT_MATCH_FOUND
- Reference review: Full-can and scaption searches did not establish an exact thumbs-up scaption raise.

### MuscleWiki reference — ER_PRESS

- MuscleWiki: Pending exact match · NEEDS_REVIEW
- Reference review: Rotator Cuff External Rotations 3 covers external rotation without the seed overhead press phase. Cuban Press adds an upright-row phase, so it is another related candidate rather than an exact reference.

### MuscleWiki reference — FOAM_ROLLER_THORACIC_EXT

- MuscleWiki: Pending exact match · NEEDS_REVIEW
- Reference review: Found Thoracic Extensions Foam Roller, but direct page content could not be retrieved. Seed combines rolling and extension. Verify the full setup before assigning.

### MuscleWiki reference — WALL_SLIDES

- MuscleWiki: Pending exact match · NO_EXACT_MATCH_FOUND
- Reference review: No exact wall-contact shoulder slide established. Wall Sit is a different exercise.

### MuscleWiki reference — CAT_COW

- MuscleWiki: [Cat Pose](https://musclewiki.com/exercise/cat-pose?model=m) · MATCHED_WITH_SETUP_NOTES
- Reference review: Page describes alternating spinal rounding and arching on all fours. Source breathing cues are opposite to the seed. Review breathing coaching separately.

### MuscleWiki reference — EASY_CYCLING

- MuscleWiki: [Stationary Bike](https://musclewiki.com/exercise/stationary-bike) · MATCHED_WITH_SETUP_NOTES
- Reference review: Source shows stationary cycling. Easy effort is the seed prescription.

### MuscleWiki reference — LEG_SWINGS_FRONT_BACK

- MuscleWiki: Pending exact match · NO_EXACT_MATCH_FOUND
- Reference review: No exact supported unloaded front/back leg swing established. Walking Lunge differs.

### MuscleWiki reference — LEG_SWINGS_SIDE

- MuscleWiki: Pending exact match · NO_EXACT_MATCH_FOUND
- Reference review: No exact supported side-to-side leg swing established. Bodyweight Swing Lunge differs.

### MuscleWiki reference — DEEP_SQUAT_HOLD

- MuscleWiki: Pending exact match · NO_EXACT_MATCH_FOUND
- Reference review: Found loaded Plate Squat Hold. It does not verify the unloaded deep squat with hands at the feet.

### MuscleWiki reference — SPIDERMAN_LUNGE

- MuscleWiki: Pending exact match · NO_EXACT_MATCH_FOUND
- Reference review: No exact push-up-position lunge with foot beside hand established.

### MuscleWiki reference — KNEE_TO_WALL_ANKLE

- MuscleWiki: Pending exact match · NO_EXACT_MATCH_FOUND
- Reference review: Wall Supported Dorsal Flexion balances on heels and raises toes. It does not match knee-to-wall rocks with heel grounded.

### MuscleWiki reference — PELVIC_TILT_LYING

- MuscleWiki: Pending exact match · NO_EXACT_MATCH_FOUND
- Reference review: No standalone supine pelvic-tilt drill established. Bridge and hamstring exercises include a tilt but add other movements.

### MuscleWiki reference — PELVIC_TILT_STANDING

- MuscleWiki: Pending exact match · NO_EXACT_MATCH_FOUND
- Reference review: No standalone standing pelvic-tilt drill established.

### MuscleWiki reference — YWT_RAISES

- MuscleWiki: Pending exact match · NEEDS_REVIEW
- Reference review: I Into W and Is Prone omit the full Y-W-T sequence. No exact three-shape routine established.

### MuscleWiki reference — RKC_PLANK

- MuscleWiki: Pending exact match · NEEDS_REVIEW
- Reference review: Generic Forearm Plank does not explicitly establish the RKC contraction/setup. Keep as a candidate only.

### MuscleWiki reference — BIRD_DOG

- MuscleWiki: [Bird Dog](https://musclewiki.com/exercise/bird-dog) · MATCHED
- Reference review: MuscleWiki page describes the same movement and equipment.

### MuscleWiki reference — WALL_PEC_STRETCH

- MuscleWiki: Pending exact match · NEEDS_REVIEW
- Reference review: Chest Stretch Variation One establishes the wall chest stretch, but not the seed arm-sliding repetitions. Confirm whether a static reference is acceptable.

### MuscleWiki reference — THORACIC_EXT_BENCH

- MuscleWiki: Pending exact match · NEEDS_REVIEW
- Reference review: Prayer Stretch 1 uses hands on the floor. Seed uses elbows on a bench. No exact supported bench version established.

### MuscleWiki reference — COBRA

- MuscleWiki: [Cobra Stretch 2](https://musclewiki.com/exercise/cobra-stretch-2) · MATCHED
- Reference review: MuscleWiki page describes the same movement and equipment.

### MuscleWiki reference — PRONE_Y_RAISE

- MuscleWiki: Pending exact match · NEEDS_REVIEW
- Reference review: Is Prone describes arms straight overhead, rather than the wide Y. Exact Y setup not verified.

### MuscleWiki reference — SCM_STRETCH

- MuscleWiki: Pending exact match · NO_EXACT_MATCH_FOUND
- Reference review: Easy Pose Neck Stretch is general neck flexion/lateral flexion and does not establish the seed rotation-plus-extension setup.

### MuscleWiki reference — SCALENE_STRETCH

- MuscleWiki: Pending exact match · NO_EXACT_MATCH_FOUND
- Reference review: No exact combined side bend, rotation, and chin-up scalene setup established.

### MuscleWiki reference — CHIN_TUCKS

- MuscleWiki: Pending exact match · NEEDS_REVIEW
- Reference review: Laying Chin Tucks verifies only the lying variation. Seed combines lying, seated, and wall-supported versions, and the plan uses seated cues too. Confirm whether to split variants.

### MuscleWiki reference — SUBOCCIPITAL_RELEASE

- MuscleWiki: Pending exact match · NO_EXACT_MATCH_FOUND
- Reference review: No exact ball-at-base-of-skull release established.

### MuscleWiki reference — CHILDS_POSE

- MuscleWiki: [Child Pose Arms Extended](https://musclewiki.com/exercise/child-pose-arms-extended) · MATCHED_WITH_SETUP_NOTES
- Reference review: Arms-extended pose matches. Wide-knee positioning is a seed cue.

### MuscleWiki reference — THREAD_THE_NEEDLE

- MuscleWiki: Pending exact match · NO_EXACT_MATCH_FOUND
- Reference review: Thread The Needle Hip Over Knees includes a pigeon-like leg setup in the retrieved text. It does not verify the seed tabletop threading setup.

### MuscleWiki reference — DOWNWARD_DOG

- MuscleWiki: [Downward Dog](https://musclewiki.com/exercise/downward-dog) · MATCHED
- Reference review: MuscleWiki page describes the same movement and equipment.

### MuscleWiki reference — KNEELING_HIP_FLEXOR

- MuscleWiki: Pending exact match · NEEDS_REVIEW
- Reference review: Hip Flexor Stretch Kneeling Lunge 1 differs in trunk/glute cues. Review before treating it as the exact fixed-pelvis version.

### MuscleWiki reference — HALF_SPLIT

- MuscleWiki: Pending exact match · NO_EXACT_MATCH_FOUND
- Reference review: Hamstrings Stretch Variation Three is seated. No exact half-kneeling half-split setup established.

### MuscleWiki reference — PIGEON

- MuscleWiki: Pending exact match · NEEDS_REVIEW
- Reference review: Found Pigeon Pose in the official yoga/glutes catalog. Its text combines a leg-behind cue with an ankle-on-thigh seated cue. This is ambiguous relative to the seed front-shin/back-leg-extended setup. Needs visual confirmation before assigning an exact link.

### MuscleWiki reference — NINETY_NINETY

- MuscleWiki: Pending exact match · NEEDS_REVIEW
- Reference review: Bodyweight Ninety Ninety Hip Stretch is a static hold. Seed rotates knees to switch sides, so exact dynamic drill is not verified.

### MuscleWiki reference — COUCH_STRETCH

- MuscleWiki: Pending exact match · NO_EXACT_MATCH_FOUND
- Reference review: Seated Quad Stretch differs from the back-foot-elevated kneeling couch stretch.

### MuscleWiki reference — NECK_SIDE_STRETCH

- MuscleWiki: Pending exact match · NEEDS_REVIEW
- Reference review: Easy Pose Neck Stretch omits the wrist-behind-back setup and added head rotations.

### MuscleWiki reference — QUADRUPED_REACH

- MuscleWiki: Pending exact match · NEEDS_REVIEW
- Reference review: Bodyweight Thoracic Spine Rotation is related, but starts with chest toward the ground and describes a hold. Seed specifies quadruped repeated elbow rotation with a pillow between knees.

### MuscleWiki reference — REVERSE_PALM_FOREARM

- MuscleWiki: Pending exact match · NO_EXACT_MATCH_FOUND
- Reference review: Forearm stretch search did not establish the exact all-fours, fingers-toward-knees setup.

### MuscleWiki reference — CHILDS_POSE_TRICEPS

- MuscleWiki: Pending exact match · NEEDS_REVIEW
- Reference review: Child Pose Elbows On Block does not explicitly establish hands behind the head. Review before using for the seed triceps variant.

### MuscleWiki reference — WRIST_EXTENSIONS

- MuscleWiki: [Dumbbell Wrist Extension](https://musclewiki.com/exercise/dumbbell-wrist-extension) · MATCHED
- Reference review: MuscleWiki page describes the same movement and equipment.
