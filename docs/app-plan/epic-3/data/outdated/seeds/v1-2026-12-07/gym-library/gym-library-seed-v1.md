# Gym Tracker — Gym Library Seed Data (v1)

Dec 7, 2026 · reusable content: muscles, exercises, tracks & stages, flags. **Not tied to any plan** — every plan template (5-day now, 4-day later) points into this library.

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
- Equipment: MACHINE · Target type: WEIGHT_REPS
- Primary: Upper chest · Secondary: Front delts, Triceps — outer heads
- How to: (1) Set the seat so the handles start level with your upper chest, just below the collarbone. (2) Back and shoulder blades flat against the pad, shoulders down. (3) Press up and slightly in without locking the elbows hard. (4) Lower slowly until you feel a stretch across the upper chest.
- Mistakes: Seat too low, so the handles start above the shoulders and it turns into a shoulder press.; Shoulders shrugging up or rolling forward.; Bouncing out of the bottom.
- Source: *Research addition (incline pressing targets the clavicular head; machines grow muscle as well as free weights). No incline machine? Use a Smith-machine incline press or a light low-incline dumbbell press.*

**Machine chest press** — `MACHINE_CHEST_PRESS`
- Equipment: MACHINE · Target type: WEIGHT_REPS
- Primary: Mid chest · Secondary: Front delts, Triceps — outer heads
- How to: (1) Set the seat so the handles line up with mid-chest. (2) Shoulder blades back and down. (3) Press without locking the elbows hard. (4) Return slowly until you feel a chest stretch.
- Mistakes: Shoulders rolling forward at the end of the press.; Rushing the lowering.

**Flat dumbbell press** — `FLAT_DB_PRESS`
- Equipment: DUMBBELL, BENCH · Target type: WEIGHT_REPS
- Primary: Mid chest · Secondary: Front delts, Triceps — outer heads
- How to: (1) Lie flat, feet planted, shoulder blades squeezed together. (2) Lower the dumbbells to chest level with elbows at about 45°. (3) Press up until the arms are straight.
- Mistakes: Bouncing at the bottom.; Flaring the elbows to 90°.

**Barbell bench press** — `BARBELL_BENCH_PRESS`
- Equipment: BARBELL, BENCH · Target type: WEIGHT_REPS
- Primary: Mid chest · Secondary: Front delts, Triceps — outer heads
- How to: (1) Shoulder blades pinned back, feet driving into the floor. (2) Lower the bar to the lower chest. (3) Press up and slightly back. (4) Use a spotter or safety bars.
- Mistakes: Bouncing the bar off the chest.; Hips lifting off the bench.; Training heavy without safeties.

**Incline dumbbell press** — `INCLINE_DB_PRESS`
- Equipment: DUMBBELL, BENCH · Target type: WEIGHT_REPS
- Primary: Upper chest · Secondary: Front delts, Triceps — outer heads
- How to: (1) Set the bench 1–2 notches up (up to 30–45° if your ribcage is steep). (2) Use a lighter weight than on flat and go for a deep stretch at the bottom. (3) Elbows at about 45°; press up and slightly in.
- Mistakes: Bench too steep, so the front shoulders take over.; Cutting the stretch short.

**Pec deck / machine fly** — `PEC_DECK`
- Equipment: MACHINE · Target type: WEIGHT_REPS
- Primary: Lower / outer chest · Secondary: Mid chest
- How to: (1) Arms slightly bent, handles at chest height. (2) Bring the hands together while the chest stays up. (3) Open slowly into a stretch.
- Mistakes: Shoulders rolling forward.; Letting the weight slam back.

**Seated cable fly** — `SEATED_CABLE_FLY`
- Equipment: CABLE, BENCH · Target type: WEIGHT_REPS
- Primary: Lower / outer chest · Secondary: Mid chest
- How to: (1) Cables at shoulder height; sit with a pad or foam roller behind your back for a deeper stretch. (2) Squeeze the biceps toward the sides of the chest. (3) Stop the set when the shoulders start rolling forward.
- Mistakes: Turning it into a press.; Shoulders taking over at the end of the set.

### Back

**Lat pulldown, wide grip** — `LAT_PULLDOWN_WIDE`
- Equipment: CABLE · Target type: WEIGHT_REPS
- Primary: Lats — width · Secondary: Mid back — thickness, Biceps
- How to: (1) Thighs locked under the pad, lean back slightly. (2) Pull the bar to the upper chest by driving the elbows down toward the hips. (3) Let the arms go fully straight at the top.
- Mistakes: Yanking with body weight.; Pulling behind the neck.

**One-arm dumbbell row (high-to-low)** — `ONE_ARM_DB_ROW`
- Equipment: DUMBBELL, BENCH · Target type: WEIGHT_REPS
- Primary: Lats — width · Secondary: Mid back — thickness, Biceps
- How to: (1) Support one hand and knee on a bench (ideally angled slightly down). (2) Keep the elbow tight to your side and sweep it in an arc toward the hip. (3) Forearm stays vertical.
- Mistakes: Twisting the torso to move the weight.; Curling the weight with the biceps.

**Seated cable row** — `SEATED_CABLE_ROW`
- Equipment: CABLE · Target type: WEIGHT_REPS
- Primary: Mid back — thickness · Secondary: Lats — width, Biceps
- How to: (1) Chest up, slight knee bend. (2) Pull the handle to the stomach, squeezing the shoulder blades together. (3) Let the shoulder blades open fully on the way back.
- Mistakes: Rocking the torso.; Shrugging the shoulders up.

**Chest-supported row (bench about 30°)** — `CHEST_SUPPORTED_ROW_30`
- Equipment: DUMBBELL, BENCH · Target type: WEIGHT_REPS
- Primary: Mid back — thickness · Secondary: Rear delts, Biceps
- How to: (1) Lie chest-down on a bench set 2–3 notches up (about 30°). (2) Pull the elbows back at about 45° (arrow shape). (3) Let the shoulder blades open fully, then squeeze them together.
- Mistakes: Only the arms move while the shoulder blades stay still.; Using too much weight.

**Lat pulldown, close / neutral grip** — `LAT_PULLDOWN_CLOSE_NEUTRAL`
- Equipment: CABLE · Target type: WEIGHT_REPS
- Primary: Lats — lower · Secondary: Biceps
- How to: (1) Use a close or neutral (palms facing) grip. (2) Pull the elbows down toward the hips, chest up. (3) Arms fully straight at the top.
- Mistakes: Pulling the bar toward the chest with the biceps.; Leaning back too far.

**Neutral-grip pulldown, leaning back** — `NEUTRAL_PULLDOWN_LEAN`
- Equipment: CABLE · Target type: WEIGHT_REPS
- Primary: Lats — lower · Secondary: Biceps
- How to: (1) Lean back about 10–15°. (2) Keep the elbows in front of you and drive them toward the hips. (3) Think 'shove the shoulders down', not 'pull with the arms'.
- Mistakes: Pulling the grip to the chest.; Shoulders creeping up toward the ears.

**Chest-supported row (bench about 60°)** — `CHEST_SUPPORTED_ROW_60` *(not in a track yet — kept for later swaps)*
- Equipment: DUMBBELL, BENCH · Target type: WEIGHT_REPS
- Primary: Mid back — thickness · Secondary: Rear delts
- How to: (1) Bench about 2–3 notches down from upright. (2) Elbows flared; row up and back while shrugging slightly.
- Mistakes: Turning it into an upright row.

### Legs

**Leg press** — `LEG_PRESS`
- Equipment: MACHINE · Target type: WEIGHT_REPS
- Primary: Quads — squat pattern · Secondary: Glutes
- How to: (1) Feet shoulder-width, mid-platform. (2) Lower until the knees are at about 90° or deeper, as long as the lower back stays on the pad. (3) Push through the whole foot.
- Mistakes: Locking the knees out hard.; Hips lifting off the seat.

**Goblet squat** — `GOBLET_SQUAT`
- Equipment: DUMBBELL · Target type: WEIGHT_REPS
- Primary: Quads — squat pattern · Secondary: Glutes
- How to: (1) Hold a dumbbell at the chest. (2) Sit down between the knees, chest up, heels down. (3) Go to at least thighs parallel, then drive up through the whole foot.
- Mistakes: Heels lifting (tight ankles — elevate the heels).; Knees caving in.

**Barbell back squat** — `BARBELL_SQUAT`
- Equipment: BARBELL · Target type: WEIGHT_REPS
- Primary: Quads — squat pattern · Secondary: Glutes, Hamstrings — hip hinge
- How to: (1) Bar on the upper back, brace the core. (2) Sit down to at least parallel with the knees tracking over the toes. (3) Elevate the heels if depth is hard. (4) Use a rack with safety bars.
- Mistakes: Knees caving in.; Losing the brace and rounding at the bottom.

**Seated leg curl** — `SEATED_LEG_CURL`
- Equipment: MACHINE · Target type: WEIGHT_REPS
- Primary: Hamstrings — knee flexion · Secondary: —
- How to: (1) Lock the thigh pad down, pad just above the heels. (2) Lean slightly forward from the hips for a deeper hamstring stretch. (3) Curl fully, then lower slowly to almost straight.
- Mistakes: Hips sliding forward off the seat.; Short range at the top (stretched) end.

**Dumbbell Romanian deadlift** — `DB_RDL`
- Equipment: DUMBBELL · Target type: WEIGHT_REPS
- Primary: Hamstrings — hip hinge · Secondary: Glutes
- How to: (1) Dumbbells in front of the thighs, soft knees. (2) Push the hips back while the dumbbells slide down the legs, back flat, until you feel a hamstring stretch (about mid-shin). (3) Stand up by driving the hips forward.
- Mistakes: Rounding the back.; Turning it into a squat.

**Barbell Romanian deadlift** — `BARBELL_RDL`
- Equipment: BARBELL · Target type: WEIGHT_REPS
- Primary: Hamstrings — hip hinge · Secondary: Glutes
- How to: (1) Same hinge as the dumbbell version. (2) Bar stays touching the legs. (3) Stop when the hamstrings are fully stretched.
- Mistakes: Rounding the back.; Bar drifting away from the legs.

**Hip thrust (dumbbell or machine)** — `HIP_THRUST`
- Equipment: DUMBBELL, BENCH · Target type: WEIGHT_REPS
- Primary: Glutes · Secondary: Hamstrings — hip hinge
- How to: (1) Upper back on a bench, dumbbell on the hips (or use a hip-thrust machine). (2) Feet placed so the shins are vertical at the top. (3) Chin tucked; drive the hips up and squeeze the glutes for 1 s.
- Mistakes: Arching the lower back at the top (belly button highest point).; Feet too close (quads take over) or too far (hamstrings take over).

**Barbell hip thrust** — `BARBELL_HIP_THRUST`
- Equipment: BARBELL, BENCH · Target type: WEIGHT_REPS
- Primary: Glutes · Secondary: Hamstrings — hip hinge
- How to: (1) Same setup as the hip thrust, with a padded barbell across the hips. (2) Straight line from head to knees at the top; squeeze 1 s.
- Mistakes: Arching the lower back.; Bar rolling toward the stomach.

**Standing calf raise (machine)** — `STANDING_CALF_RAISE`
- Equipment: MACHINE · Target type: WEIGHT_REPS
- Primary: Calves · Secondary: —
- How to: (1) Knees straight (standing beats seated for growth). (2) Pause 1–2 s in the bottom stretch, rise as high as possible, lower slowly.
- Mistakes: Bouncing.; Short range.

**Leg extension** — `LEG_EXTENSION` *(not in a track yet — kept for later swaps)*
- Equipment: MACHINE · Target type: WEIGHT_REPS
- Primary: Quads — squat pattern · Secondary: —
- How to: (1) Lean back if the machine allows (more stretch on the front of the thigh). (2) Extend to full lockout, lower slowly.
- Mistakes: Swinging the weight.

**Walking lunge** — `WALKING_LUNGE` *(not in a track yet — kept for later swaps)*
- Equipment: DUMBBELL · Target type: WEIGHT_REPS
- Primary: Quads — squat pattern · Secondary: Glutes
- How to: (1) Long step; back knee almost touches the floor. (2) Slight forward lean for more glutes.
- Mistakes: Short steps.; Front knee caving in.

**Glute-dominant step-down** — `GLUTE_STEP_DOWN` *(not in a track yet — kept for later swaps)*
- Equipment: DUMBBELL, BENCH · Target type: WEIGHT_REPS
- Primary: Glutes · Secondary: Quads — squat pattern
- How to: (1) Stand on a bench at a height where the front thigh is parallel at the bottom. (2) Hold the weight in the opposite hand; lower the free leg slowly. (3) Keep the knee from drifting far forward.
- Mistakes: Pushing off the floor with the lower leg.

### Shoulders

**Machine shoulder press** — `MACHINE_SHOULDER_PRESS`
- Equipment: MACHINE · Target type: WEIGHT_REPS
- Primary: Front delts · Secondary: Side delts, Triceps — outer heads
- How to: (1) Handles start at about chin level, back against the pad. (2) Press overhead without arching the back.
- Mistakes: Arching the lower back.; Half reps at the bottom.

**Seated dumbbell shoulder press** — `SEATED_DB_SHOULDER_PRESS`
- Equipment: DUMBBELL, BENCH · Target type: WEIGHT_REPS
- Primary: Front delts · Secondary: Side delts, Triceps — outer heads
- How to: (1) Bench 1–2 notches below upright. (2) Elbows flare slightly as you press; tuck them on the way down.
- Mistakes: Arching the back.; Dumbbells drifting forward.

**Dumbbell lateral raise** — `DB_LATERAL_RAISE`
- Equipment: DUMBBELL · Target type: WEIGHT_REPS
- Primary: Side delts · Secondary: —
- How to: (1) Slight elbow bend. (2) Raise the arms out to the sides up to shoulder height, leading with the elbows. (3) Lower slowly.
- Mistakes: Swinging.; Shrugging.; Going too heavy.

**Cable lateral raise** — `CABLE_LATERAL_RAISE`
- Equipment: CABLE · Target type: WEIGHT_REPS
- Primary: Side delts · Secondary: —
- How to: (1) Cable set slightly above the floor; the arm starts behind the body. (2) Raise out to shoulder height and lower slowly. (3) Add weight once all sets reach 15.
- Mistakes: Turning the body to cheat the weight up.

**Reverse pec deck** — `REVERSE_PEC_DECK`
- Equipment: MACHINE · Target type: WEIGHT_REPS
- Primary: Rear delts · Secondary: Mid back — thickness
- How to: (1) Face the pad, arms straight ahead. (2) Sweep the arms back and out to shoulder level.
- Mistakes: Squeezing the shoulder blades hard — let the rear shoulders do the work.

**Reverse cable fly** — `REVERSE_CABLE_FLY`
- Equipment: CABLE · Target type: WEIGHT_REPS
- Primary: Rear delts · Secondary: Mid back — thickness
- How to: (1) Cables slightly above shoulder height. (2) Cross the arms to grab the opposite handles; let the arms cross at the start for a deeper stretch. (3) Sweep out wide.
- Mistakes: Bending the elbows into a row.

### Arms

**Dumbbell curl** — `DB_CURL`
- Equipment: DUMBBELL · Target type: WEIGHT_REPS
- Primary: Biceps · Secondary: Brachialis & forearm
- How to: (1) Elbows pinned to the sides. (2) Curl up while turning the palms up; lower fully.
- Mistakes: Swinging the body.; Elbows drifting forward.

**Lying incline dumbbell curl** — `LYING_INCLINE_DB_CURL`
- Equipment: DUMBBELL, BENCH · Target type: WEIGHT_REPS
- Primary: Biceps · Secondary: —
- How to: (1) Lie back on an incline bench so the arms hang behind the body. (2) Curl without the elbows moving forward; the bottom (stretch) is the hardest part.
- Mistakes: Elbows swinging forward.; Cutting the bottom range short.

**Behind-the-body cable curl** — `BEHIND_BODY_CABLE_CURL`
- Equipment: CABLE · Target type: WEIGHT_REPS
- Primary: Biceps · Secondary: —
- How to: (1) Face away from a low cable so the arm starts behind the body. (2) Curl without letting the elbow drift forward.
- Mistakes: Leaning forward to shorten the stretch.

**Reverse preacher curl** — `REVERSE_PREACHER_CURL` *(not in a track yet — kept for later swaps)*
- Equipment: DUMBBELL, BENCH · Target type: WEIGHT_REPS
- Primary: Biceps · Secondary: —
- How to: (1) Arm over the back of an incline bench so the upper arm is behind the body. (2) Curl slowly through full range.
- Mistakes: Partial reps.

**Hammer curl** — `HAMMER_CURL`
- Equipment: DUMBBELL · Target type: WEIGHT_REPS
- Primary: Brachialis & forearm · Secondary: Biceps
- How to: (1) Palms facing each other, elbows pinned. (2) Curl up and lower fully.
- Mistakes: Swinging.; Bent wrists.

**Cable pushdown** — `CABLE_PUSHDOWN`
- Equipment: CABLE · Target type: WEIGHT_REPS
- Primary: Triceps — outer heads · Secondary: —
- How to: (1) Elbows pinned at the sides. (2) Push down to straight arms. (3) Let the forearms come up to about 90° on the return.
- Mistakes: Elbows drifting forward.; Leaning over the weight.

**Overhead dumbbell extension** — `OVERHEAD_DB_EXTENSION`
- Equipment: DUMBBELL · Target type: WEIGHT_REPS
- Primary: Triceps — long head · Secondary: Triceps — outer heads
- How to: (1) Hold one dumbbell overhead with both hands. (2) Lower it behind the head with the elbows pointing up, then extend.
- Mistakes: Elbows flaring wide.; Arching the back.

**Overhead cable / rope extension** — `OVERHEAD_CABLE_EXTENSION`
- Equipment: CABLE · Target type: WEIGHT_REPS
- Primary: Triceps — long head · Secondary: Triceps — outer heads
- How to: (1) Face away from the cable, elbows overhead. (2) Extend fully and let the hands go deep behind the head for the stretch. (3) Pick the angle that's pain-free for your elbows.
- Mistakes: Elbow pain — change the angle or handle.; Short range.

### Abs & core

**Crunch** — `CRUNCH`
- Equipment: NONE · Target type: REPS
- Primary: Upper abs · Secondary: —
- How to: (1) Curl the ribcage toward the pelvis ('C' shape) until the shoulder blades just leave the floor. (2) Lower slowly.
- Mistakes: Pulling on the neck.; Sitting all the way up (hip flexors take over).

**Rope cable crunch** — `ROPE_CABLE_CRUNCH`
- Equipment: CABLE · Target type: WEIGHT_REPS
- Primary: Upper abs · Secondary: —
- How to: (1) Kneel facing the cable, rope by the ears, hips locked at 90°. (2) Fold the chest toward the pelvis by rounding the spine. (3) Add weight at 3×12.
- Mistakes: Hips swinging back to the heels.; Pulling with the arms.

**Reverse crunch (knees tucked)** — `REVERSE_CRUNCH`
- Equipment: NONE · Target type: REPS
- Primary: Lower abs · Secondary: —
- How to: (1) On your back, knees tucked toward the chest. (2) Curl the hips up off the floor toward the chest ('C' shape). (3) Lower slowly.
- Mistakes: Swinging the legs.; Keeping the back flat (hip flexors do the work).

**Reverse crunch (legs straighter)** — `REVERSE_CRUNCH_EXTENDED`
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
| 1 | Hip thrust (dumbbell or machine) | 3 × 10–15 | 1.5 min | Stop with 2–3 good reps left | 6+ weeks |  |
| 2 | Barbell hip thrust | 3 × 10–15 | 2 min | Stop with 0–2 reps left | — (top stage) |  |

**Calves** — `LEGS_CALVES_GYM` · beginner start: Stage 1 · intermediate start: Stage 2

| Stage | Exercise | Sets × reps | Rest | Effort | Move on after | Notes |
|---|---|---|---|---|---|---|
| 1 | Standing calf raise (machine) | 3 × 12–15 | 1 min | Stop with 2–3 good reps left | 4+ weeks |  |
| 2 | Standing calf raise (machine) | 3 × 10–15 | 1 min | Stop with 0–2 reps left | — (top stage) | Heavier, with a 2 s pause in the bottom stretch. |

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
| 1 | Cable pushdown | 3 × 10–12 | 1.5 min | Stop with 2–3 good reps left | 4+ weeks |  |
| 2 | Cable pushdown | 3 × 10–15 | 1.5 min | Stop with 0–2 reps left | — (top stage) |  |

**Triceps — long head** — `ARMS_TRICEPS_LONG_GYM` · beginner start: Stage 1 · intermediate start: Stage 2

| Stage | Exercise | Sets × reps | Rest | Effort | Move on after | Notes |
|---|---|---|---|---|---|---|
| 1 | Overhead dumbbell extension | 2 × 12–15 | 1 min | Stop with 2–3 good reps left | 4+ weeks |  |
| 2 | Overhead cable / rope extension | 3 × 10–15 | 1.5 min | Stop with 0–2 reps left | — (top stage) |  |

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
