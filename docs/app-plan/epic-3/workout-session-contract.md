# GT-06.01 — Workout session contract review

Status — Accepted for GT-06.01. The initial GT-06.03 draft-lifecycle choices are recorded below. Upload details continue in GT-07.01.

Reviewed against the current Prisma schema, the GT-03 plan resolver and progression APIs, the December specification and decisions, the earlier workout-history rules, and prototype screens 11–15. The user accepted the logging, time-zone, pause/resume timer and rest-day rules recorded below. The implementation plan identifies dependencies for subsequent tasks.

## Settled baseline

- Start with the five-day gym plan and unflagged shared warm-ups and cool-downs. Every new muscle track starts at exercise Stage 1. Home content and personalization remain later work.
- Keep the two accepted concepts separate. Exercise progression contains editable per-set targets for one exercise. Exercise stages select the exercise in a muscle/location track.
- Resolve the user's current weekday assignments, section order, exercise stages and selected progression targets. Use the same feature-owned resolver that supplies Plan.
- Preserve exercise progression independently of the plan. Plan resets archive arrangements while keeping progression and completed history.
- Progression changes and exercise-stage changes require a connection. Saved workout targets remain usable offline once the workout availability work is implemented.
- Show explicit loading, failed-read recovery and missing-plan actions. Server authorization scopes every protected read and write to the authenticated account.

## Accepted product decisions

- Main exercises without weights record actual reps and completion. Shared warm-ups and stretches record completion only.
- Capture the phone’s IANA time zone at Start and keep it for the session, including when the phone’s time zone changes later.
- Pause the timer when the user leaves the active workout screen or hides the app. Resume the same timer on returning. Keep recorded activity intact during the pause.
- Save durationSeconds as accumulated active timer time. startedAt and endedAt describe the full chronological span and can differ from that active duration.

## GT-06.03 draft lifecycle decisions

- Keep one unfinished workout on the phone in account-scoped local storage. Upload only after Finish. A second Start resumes that same draft, including after reload; starting a different workout with logged activity asks to keep going, save it or discard it. See [GT-10.01](epic-3-decisions.md#gt-1001--start-and-change-workout--december-31-2026).
- Keep an unfinished draft until the user finishes or explicitly discards it. There is no automatic 24-hour close.
- When online, save a missing default exercise progression target before freezing the workout snapshot. When offline, allow a local snapshot without a saved target ID; later upload must initialize or match the target before awarding progression credit. It must never award credit to a temporary GET-only target ID.
- GT-07.01 still needs to define completed-payload acknowledgment, retry and retention details. GT-07.03 completes app-termination recovery and timer durability.

## Rest-day walking

Walking is a suggestion only for the first release. Today shows a walking recommendation, with no Start-walking session or recorded walking workout. Rest days keep their current structure without a synthetic PlanDay row.

## Timer implementation contract

The draft owns accumulated active milliseconds, the current running-interval start timestamp and paused/running state. Account for the interval once before pausing, then clear its start timestamp. Resuming begins a new interval without adding the time spent away. Render the display from this single session state.

Navigating to another app screen, including the workout list or exercise details, pauses the timer. Returning to the active workout screen resumes it if the app is visible. Hidden/background tabs remain paused. Navigation, visibility changes and repeated Resume actions must not create duplicate timers or count an interval twice.

Reload and app-termination recovery follow GT-07.01/GT-07.03. These tasks must preserve the last saved active duration rather than reconstructing it as the entire elapsed span since startedAt.

## Session snapshot

At Start, construct one account-owned session snapshot with a client-generated UUID.

| Area | Fields and ownership |
| --- | --- |
| Session identity | Session ID, authenticated user ID, active plan ID and source personal PlanDay ID |
| Workout context | Selected location, day focus, source weekday and resolved section order |
| Timing | startedAt as an absolute timestamp, captured phone IANA timeZone and accumulated active timer duration |
| Exercise identity | Stable source PlanItem ID, actual exercise ID, name and primary/secondary muscle snapshot |
| Exercise stage | TrackStage ID when applicable, preserving the exercise chosen when the session started |
| Progression target | ExerciseStage ID when a saved target exists, preserving its independent user/exercise ownership |
| Prescription | Full displayed dose, target type and logging method. Copy per-set reps and optional kg separately from actual values. |
| Recorded activity | Stable workout-exercise and set IDs, actual values, doneAt and activityDate derived from doneAt in the captured session time zone |
| Final result | endedAt, durationSeconds and retained recorded activity. Completion and sync lifecycle are resolved in GT-07.01. |

The source PlanItem ID identifies the workout slot. The actual exercise ID identifies the exercise resolved for this session. Both are needed when the track later advances.

For an exercise with no saved progression, online Start saves the default target and then reloads the resolved week. Offline Start keeps the target ID null and copies the current prescription. Credit awaits the upload flow in GT-07.

## Changes during a workout

Use stable item and target IDs instead of array positions.

- Reordering changes the session's visible sequence. Retain completed sets, target snapshots and actual values.
- Editing a progression target does not change the running workout. New targets apply from the next workout. Decided December 31, 2026.
- Selecting another exercise stage replaces an exercise that has no logged activity in the running workout. With logged activity, the exercise stays and the new stage applies from the next workout.
- Replacing an active workout that has logged activity asks first. The user keeps it running, saves it to history or discards it. There is never a second active draft.
- A plan reset preserves completed history. An existing session must retain its source plan/day references, even when that plan is archived.

The accepted first-release draft lives on one phone and is keyed by account. GT-07.01/GT-07.03 finish account reauthentication, abandonment, retry and recovery behavior. The server Workout table remains finalized-only.

## Proposed schema and migration work

1. Add Workout.location. Backfill from each workout's referenced Plan.template.location before making it required. Keep historical values independent of future profile changes.
2. Add nullable WorkoutExercise.sourcePlanItemId with a restricted PlanItem relation. Existing historical rows retain null where the original slot cannot be established. Validate new source items against the workout's source day/template.
3. Add a REPS member to LoggingMethod and update the session resolver and relevant seed mapping. Main reps-only exercises use actual reps and completion. Warm-up/cool-down completion behavior is selected by the section.
4. Preserve the existing WorkoutExercise.stageId and trackStageId, per-set target/actual columns, targetSnapshot, timeZone, doneAt and activityDate. These already provide the basic history fields.
5. Active drafts use account-scoped IndexedDB. The finalized Workout table does not gain an active status. Rest-day walking requires no source/session migration in this release.

GT-06.03 adds migrations for location, source PlanItem and REPS. It removes the old WorkoutExercise constraint that prevented storing both an exercise-stage reference and a progression-target reference. Upload validation against source plan/day/template still belongs to GT-07.

Create the location, source-item and reps-only migrations with their dependent implementation tasks. Additional lifecycle migrations follow the GT-07.01 persistence review. Schema and data changes require a reviewed migration and representative-data verification.

## Prototype and screen changes required

| Screen | Accepted direction and pending adjustments |
| --- | --- |
| 11 Today | Load the real scheduled workout and resolved exercise targets. Show Start or Resume. Keep Gym available and explain Home availability. Show walking guidance without a recordable session on rest days. |
| 12 Active workout | Use the real sections and snapshot exercises. Show accepted actual-value controls by logging method, captured location, one timer that pauses away from the screen, and clear done states. |
| 13 Workout list | Show the same session snapshot and recorded progress, with navigation back to the selected item. |
| 14 Workout summary | Summarize recorded activity from the completed session. Streaks, best lifts and the animated body map remain separate pending product/provider work. |
| 15 Exercise details | Reuse the implemented details page and its distinct progression and exercise-stage actions. Preserve workout context on Back when the entry point is an active session. |

The prototype retains sample exercises, sample streaks and static summary values. They are visual references. Implemented screens must use real account/session data and truthful empty states.

## Acceptance examples for implementation

- Swapping the scheduled weekdays before Start changes which workout Today shows.
- Changing a target before Start changes the new session prescription.
- Changing a target after completing a set keeps that completed set's original target and actual values.
- A completed set at 0 kg remains distinct from an unset weight.
- Reopening a workout list resumes the same session and timer.
- Advancing a track after a finalized workout leaves its recorded exercise and target references intact.
- A user cannot read, edit or upload another account's session.
- A session started in one time zone retains that zone even if the phone’s zone changes before Finish. Derive each activity date from its timestamp in the captured session zone.
- Completing sets on both sides of midnight preserves their respective activity dates in the session zone. Workout-day qualification remains a separate progress-rule dependency.
- Two minutes on the workout screen, five minutes away, then three more minutes on the workout screen produces five minutes of active duration across ten minutes of wall-clock time.
- Leaving and returning repeatedly preserves one session, its logged sets and its accumulated timer.
- On a rest day, Today shows walking guidance without creating a workout or offering a walking-session Start action.

## Rules consulted

React feature boundaries and routing ownership, NestJS feature/application boundaries, Prisma model and history-reference integrity, and runtime/business validation. Existing project decisions govern the draft rules.

## Prototype verification

The active-workout prototype now starts its timer at zero, pauses on leaving the screen, pauses when hidden, and resumes the same accumulated duration on return. Main reps-only entries show reps and completion controls without weight fields. Warm-up/cool-down entries retain their completion controls. These are prototype behaviors. Production workout implementation follows GT-06.02–GT-06.08.

## Upload and sync lifecycle — GT-07.01

Accepted December 30, 2026. This section replaces the GT-07 items listed as open above.

### Upload

`POST /api/workouts` accepts one finished workout. The account comes from the access token and is never part of the payload. The payload carries the session ID, plan and day IDs, location, start and end times, active seconds, time zone, and every exercise in the session with its sets. Untouched exercises are included so workout-day rules can use the full count.

| Case | Result |
| --- | --- |
| New session ID | Save the workout, exercises, sets and credits in one transaction, then acknowledge. |
| Same ID, same payload | Return the original acknowledgment and change nothing. |
| Same ID, different payload, or an ID owned by another account | 409. The original stays as it was. |
| Reference that does not belong to the account, plan, day or exercise, or inconsistent activity | 400. Nothing is saved. |

The server derives each activity date from its completion time in the captured time zone. It accepts archived plans and earlier exercise stages, because a late upload describes the plan as it was at Start.

### Session credit

A main exercise earns one credit when the number of logged sets reaches its target set count. Actual reps and weight do not matter. A deleted target set must be replaced by another logged set. One workout gives at most one credit per exercise.

An exercise started offline without a saved target is resolved at upload. The server creates the default target from the snapshot if the user has none, or uses a saved target with the same sets. If saved targets differ from the snapshot, the workout is saved without credit.

### Phone queue

- Finish moves the draft into the account's queue as pending. It stays there until the server acknowledges it.
- The app uploads after Finish, on opening, on reconnecting, on returning to the app, and every minute while open.
- Network failures, server errors and rate limits keep the workout pending. A 400, 409, 413 or 422 marks it failed with the reason. Failed workouts retry when the user asks, and once more before they are removed.
- An expired login leaves the queue untouched. Uploading resumes after the same account signs in. Another account can neither see nor upload it.
- A workout leaves the phone once the server confirms it. One that cannot upload is removed 14 days after it was finished, after a warning and one last attempt. [GT-09.01](epic-3-decisions.md#gt-0901--offline-mode-and-phone-storage--december-31-2026) has the full rules.

### Unfinished workouts

An unfinished workout stays until the user finishes or discards it, including across midnight and after a plan swap or reset. Today shows the day it started. Finishing it later keeps each set's own completion time and activity date.

### Acceptance examples

- Finish offline, close the app and reopen it: the summary opens and the workout is still pending.
- The server saves the workout but the reply is lost: the retry returns the same acknowledgment and one workout exists.
- Sets logged at 23:50 and 00:10 keep their two activity dates.
- Reset the plan before a pending workout uploads: the upload succeeds against the archived plan.
- Sign out with a pending workout and sign in as someone else: nothing uploads. Sign back in as the first account: it uploads once.
