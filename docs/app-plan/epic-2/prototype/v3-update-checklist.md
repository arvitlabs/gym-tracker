# Prototype updates for December 7 v3

Keep the existing HTML prototype as a visual reference. This checklist records the changes needed for the muscle-part and track model described in the December 7 spec and data model supplied from Downloads. Prototype edits will follow later.

## Screen changes

- 05 Experience, Location & Schedule. Experience selects starting stages within tracks. Location becomes a profile default. Show the five-day plan as the first build target.
- 06 Lifestyle & Body. Map optional desk-job, posture, and pain answers to flags. Flagged rows stack and duplicate exercises appear once per day. Pain content and flag activation timing remain to be phased.
- 08 Plan Result and 09 Plan Week. Present one template per day count. Main sections contain muscle-part slots. Resolve their displayed exercise through the selected location's track and current stage. Preserve weekday movement, section ordering, and reset behavior.
- 10 Track Stages. Show a muscle part's location-specific stage chain with exercise, sets, rep range, rest, effort, and move-on guidance. Separate working-weight changes within a stage from manual movement to the next stage.
- 11 Today. Add a Gym/Home dropdown initialized from the profile default. Apply it to the day, lock it after Start, and reset to the default the next day. Rest days show walking only.
- 12 Active Workout and 13 Workout List. Resolve main slots through Track → UserTrackState → Stage → Exercise. Apply flags to fixed warm-up and cool-down items. Apply equipment availability and deduplication. Keep the session location visible.
- 15 Exercise Detail. Display the relevant track's stage chain alongside exercise instructions and media.
- 17 Past-workout detail. Show the session location and the exercise, stage, and targets actually used at the time.
- 18 Profile. Show default location and the active day-count plan. Experience represents the starting-stage choice.
- 14 Workout Complete and 16 Progress. Reconcile the December spec's streaks, freezes, best lifts, and body-weight trend with the earlier workout-day-goal decision and the final phase split before updating these screens. Settled in GT-08.01: replace streaks and freezes with workout-day goals on screens 11, 14 and 16, keep the body map, and leave out personal bests, body-weight logging and reminders.

## Resolution example

A Chest + Abs day contains an Upper chest slot. At Gym, Stage 1 may resolve to incline machine press and a later stage to incline dumbbell press. At Home, the same slot uses a separate home track and state, or its configured nearest-exercise/skip fallback. Home content follows later.

## Decisions to resolve before implementation

- Signup in the December documents requires a unique email and phone/password login. Reconcile this with the earlier optional-email and OTP rules.
- Confirm available locations and unsupported-home messaging during the gym-only first build.
- Finalize phasing for flagged routines, extra target types, body-weight logging, and best lifts.
- Preserve the original target and exercise in workout history when a track advances. Confirm the new snapshot and offline-sync design during schema review.
