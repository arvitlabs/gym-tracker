# Current model decisions and open conflicts

December 7, 2026

Use the [new spec](../epic-1/Gym-Tracker-Spec-v3.md) and [data model](data/model/v1-2026-12-07/Gym-Tracker-Data-Model-v1.md) for conceptual structure. The [previous decision log](archive/pre-2026-12-07/epic-3-decisions.md) retains infrastructure, authentication, sync, and implementation history for selective review.

## Current structure

- One template per day count, starting with the five-day gym plan.
- Main plan items reference muscle parts. Track and current stage resolve the actual exercise.
- Gym and home tracks hold separate user stage and working-weight state.
- Every new track starts at Stage 1 regardless of experience. Users can add weight within the current stage or manually move to the next stage. Preserve existing progress when loading a plan again.
- Location defaults from profile and can change per day before Start.
- Release 1 uses shared warm-ups and cool-downs. Keep conditional items in the template and exclude them from the workout until personalization is enabled.
- Rest days contain walking only. Final phase boundaries follow content and schema preparation.

## Starting stage — December 25, 2026 · GT-02.05

This decision supersedes the experience-based starting stages in the v3 spec, December model and revision 2 seed files. Use Stage 1 for each new user track, including intermediate users. Ignore the seed's experience-specific starting positions during import. Fixed exercises and text cues have no stage.

## Later release · OPEN — Decide how to personalize workouts

Before implementing posture, pain, mobility or breathing personalization, agree on the data model and record the decision here. Keep the current `Flag` and optional item links for now. Release 1 uses items without a flag in all three sections.

- Decide whether targeting a training focus and matching a user's profile need separate tables. Review `WorkoutFocus` and `ProfileTag` as possible names.
- Decide how onboarding answers and user-selected goals affect visibility, including multiple matches and repeated exercises.
- Walk through a shared warm-up, a targeted warm-up, a conditional main item and a cool-down before changing the schema or enabling personalization.

## Resolve during schema review

- Streaks and freezes are replaced by workout-day goals. See GT-08.01 below.
- The new signup model requires unique email and phone/password access. Confirm how existing optional-email and OTP behavior should evolve.
- The new content tables illustrate readable string IDs. Reconcile these with the earlier UUID policy and existing database IDs.
- Specify historical exercise/target snapshots, timezone/date ownership, immutable stage references, and retry/conflict handling.
- Confirm whether in-progress sessions sync, and how abandonment/auto-close works. The older implementation decisions upload finalized sessions only.
- Define fixed-item equipment substitutions, deduplication precedence, and supported dose fields.
- Personal plans reference the published template version. Store each user’s schedule, ordering overrides and progression separately. Publish content revisions as a new version.
- Decide home support, body-weight logs, and best lifts activation in the revised phase split.

Keep existing infrastructure and account-isolation practices under review alongside the new product behavior.

## Exercise demonstration links — December 25, 2026

Each seed exercise retains an optional MuscleWiki page URL and separate matching notes. The user accepted keeping 43 unresolved references pending for now. Store null for a pending URL and display “Link pending” when the UI is implemented. GT-11.01 replaces the separate URL field. Candidate references remain available for later review.

## GT-06.01 — Workout session contract review

The [contract draft](workout-session-contract.md) reconciles GT-03 with the workout screens and existing history schema. The user approved actual reps and completion for main exercises without weights, completion-only shared warm-ups/stretches, and the phone’s time zone captured at session start. The timer pauses away from the active workout screen or while the app is hidden, then resumes on return. durationSeconds records accumulated active time. Rest-day walking is a suggestion only for the first release and does not create a workout session. Proposed migrations and screen changes are listed in the draft. GT-06.01 is accepted. GT-07.01 will settle the remaining offline and upload lifecycle choices.

## GT-06.03 — Active workout draft

The user chose phone-local unfinished workouts, completed-only uploads, and no automatic abandonment. A second Start resumes the existing account-owned draft. Online Start saves a missing default progression target; offline Start keeps an ID-free target snapshot for later credit resolution. GT-07.01 still owns the completed upload and retry contract.

## GT-07.01 — Offline session and sync lifecycle — December 30, 2026

The user chose three rules. Logging every target set earns session credit, whatever the actual reps or weight. The phone keeps a confirmed workout for 30 days after the server accepts it. Signing out with an unfinished or unsynced workout asks for confirmation first.

The [workout session contract](workout-session-contract.md#upload-and-sync-lifecycle--gt-0701) records the upload payload, acknowledgment, conflicts, retries and acceptance examples. Earlier choices still apply: unfinished workouts stay on the phone, only finished workouts upload, and nothing closes automatically.

## GT-08.01 — Progress, history and profile rules — December 30, 2026

The user chose workout-day goals instead of the December spec's streaks and freezes. This replaces the earlier rule that counted half of all saved exercises, including warm-ups and stretches.

- **Goal.** The active plan sets it. The five-day plan means 5 workout days a week, Monday to Sunday, and 20 a calendar month. Past periods use the plan that was active at their end.
- **Workout day.** A local date counts when at least half of the workout's main exercises have activity on that date. Activity is one logged set, or the done mark for a completion-only main exercise. Warm-ups and stretches never matter. Each date counts once.
- **Target hit.** A main exercise hits its target when every target set is logged with at least its target reps and weight. When no target weight was set, only reps are compared. Session credit keeps its own rule and ignores reps and weight.
- **Today.** After the scheduled workout is finished, Today shows it as done with a link to the summary and offers no second Start that day.
- **Profile.** Height, weight, age, goal and experience can be edited. Saving never changes the current plan, exercise stages, targets or history. Location and training days are shown as read-only.
- **Body map.** Workout Complete shows the trained muscles on a front and back figure.
- **Later.** Personal bests, body-weight logging and workout reminders.

Progress is calculated from saved workouts. Nothing stores a counter.

| Example | Result |
| --- | --- |
| Rest day with no workout | Nothing is missed. The week still shows, for example, 3 of 5. |
| Missed training day | The count stays the same. Nothing resets. |
| Legs with 3 of 5 main exercises logged and no warm-up | The date counts. |
| Legs with 2 of 5 main exercises logged | The date does not count. |
| Two workouts on one date | The date counts once. |
| 5 main exercises, 3 logged before midnight and 2 after | Only the first date counts. |
| Target 3 × 10 at 40 kg, logged 10, 10 and 9 | Below target. It still earns session credit. |

## Workout and session follow-ups — December 31, 2026

Decided by the user after GT-08. The login and exercise-stage changes are planned in GT-09.

- **Lost session refresh.** The user must not have to sign in again because a connection dropped during a refresh. Planned approach: the server accepts the previous refresh token until the phone uses its replacement.
- **Targets edited during a workout.** The running workout stays as it was. New targets apply from the next workout. This replaces the earlier rule that remaining sets take the new targets.
- **Exercise stage changed during a workout.** This is allowed. Planned handling: with no sets logged, the new exercise replaces the old one in the running workout. With sets logged, today's exercise stays and the new stage applies from the next workout.

## GT-09.01 — Offline mode and phone storage — December 31, 2026

Decided by the user. GT-09 builds these rules together with the session and exercise-stage changes above.

- **One offline mode.** The whole app reads one connection state. It checks that the server can really be reached instead of trusting the phone's signal flag.
- **No signal outside a workout.** A prompt offers Try again and Go offline. Trying again without a connection shows the prompt again.
- **No signal during a workout.** Only a small banner appears. Logging continues.
- **Back online.** The app returns to online by itself and uploads what is waiting. Sync runs only while the app is open.
- **Always kept on the phone.** The downloaded plan, the running workout and the last progress result. Without them a sudden signal loss would leave nothing to show or lose logged sets.
- **Finished workouts, uploaded.** Removed as soon as the server confirms them. This replaces the 30-day copy from GT-07.01.
- **Finished workouts, not uploaded.** Removed 14 days after they were finished, including rejected ones. One that the server refuses for the first time stays at least one more day. Today warns first, and the app tries to upload once more before it removes anything. This replaces the rule that they are never removed.
- **Unfinished workouts.** Never removed automatically.

| Example | Result |
| --- | --- |
| Signal lost on Progress, Try again fails, Go offline | The app shows saved data and an offline label until the server answers. |
| Signal lost five times during a workout | The banner comes and goes. No set or typed value is lost. |
| Workout finished online | It uploads, the summary stays open, and no copy stays on the phone. |
| Workout finished offline, app opened again after 20 days with signal | It uploads first and is not lost. |
| Rejected workout, 14 days old | Today warned about it. One last attempt fails and it is removed. |

## GT-10.01 — Start and change workout — December 31, 2026

Agreed with the user. The Start sheet follows the prototype.

- **Start button.** The round button opens a sheet with today's workout from every main screen. An unfinished workout is resumed. Today's own Start button still starts directly.
- **Planned later this week.** Starting it today swaps it with today's workout, as a swap on Plan does.
- **Done or planned earlier this week.** It is an extra session and the week stays as planned. A swap with a day that has passed would push today's workout to next week.
- **Today's workout is already done.** Any other choice is an extra session. This includes a running workout that already has enough activity to count.
- **Rest day.** Online, a later workout moves to today. Offline, it is an extra session, because offline swaps need two training days.
- **Done this week.** A workout is done when it counted as a workout day this week, so one saved with too little activity can still be started as planned.
- **Running workout.** With logged activity the app asks: Keep going, Save it and change, or Discard and change. Saving keeps only what was logged. With nothing logged the new workout replaces it without a question. This replaces the earlier rule that a change always discards.
- **Failure.** The running workout is replaced only when the new one is ready.

| Example | Result |
| --- | --- |
| Wednesday, Legs planned, start Friday's Full body | Full body is on Wednesday and Legs on Friday. |
| Wednesday, start Monday's finished Chest | Two workouts this week use Chest. No day moves. |
| One exercise logged, Save it and change | It is in history. One exercise is usually too little for a workout day, and the next workout can still count. |
| Offline on a rest day, start Thursday's workout | It runs today and stays planned for Thursday. |

## GT-11.01 — Exercise clips and videos — January 1, 2027

Decided by the user. Media must not depend on one site.

- **One list per exercise.** Each entry has a purpose, a format, an address and the name of its source. Screens choose the display from the purpose and format. Changing or adding a source changes data only. This replaces the separate MuscleWiki link field.
- **Purpose.** `MOVEMENT` is a short, silent form reminder, shown in the workout and the guide. `GUIDE` is the full video, shown in the guide. The first entry of each purpose is used.
- **Format.** `VIDEO` and `IMAGE` play in the app. `LINK` opens the source's page outside the app.
- **Videos for now.** The saved MuscleWiki pages, as links. Their videos are not copied or embedded. An exercise without a link shows “Video link pending”.
- **Clips for now.** The public-domain free-exercise-3d files, hosted with the app. Each was compared with the written steps. One that differs in equipment or setup has a note, and one that does not match is left out.
- **Credit.** Needed credit is stored with the entry and shown with the media.
- **Offline.** The clips of the downloaded plan are saved with it, about 2 MB. Links need a connection.
- **Running workout.** It keeps the clip it started with. Clips are not uploaded or stored in history.
