# L4 — Show progress on Today and after a finished workout

**ID** GT-08.05

**Parent** [L3 — Progress, history and profile](l3-progress-history-and-profile.md)

**Board issue type** Task

**Status** In review

**Iteration** Unset until sprint selection. Proposed for Sprint 4 (December 31, 2026–January 13, 2027).

**Priority** High

**Estimate** 4 focused hours, draft for sprint sizing.

**Area** Frontend with the progress read from GT-08.04

**Scope** Add the progress card from prototype screen 11 to Today, adapted to the accepted rule. Show today's workout as finished once it is completed, using the behavior chosen in GT-08.01. Add the updated progress to Workout Complete, screen 14.

**Depends on** GT-08.04, GT-06.02 and GT-06.07.

## Acceptance criteria

- Given today's scheduled workout is finished, when Today opens, then it no longer says the workout is ready and it links to the summary.
- Given the user finishes offline, when Today and Workout Complete are shown, then the progress includes that workout and says it is not uploaded yet.
- Given progress cannot be read, when Today opens, then the workout can still be started and the progress card explains the problem.
- Given it is a rest day, when Today opens, then progress is shown without suggesting a missed workout.

## Verification

Verify the criteria through normal app and API entry points. Add acceptance and relevant risk checks with the implementation. Follow the selected AI rules. For screens, match the named prototype screen and accepted updates, reuse the shared header, theme tokens and existing shadcn/MUI components, and inspect 320px, 390px and desktop widths.

Today leads with the month count and a weekly ring from prototype screen 11. A finished workout shows as done with a link to its summary, including one finished on another phone. When progress cannot load, the card says so and Start still works. Offline, the phone counts its own workouts. Workout Complete shows the updated week and says when a workout does not count.

[Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Current decisions](../../../../epic-3/epic-3-decisions.md) · [Earlier goal rules](../../../../epic-3/archive/pre-2026-12-07/epic-3-decisions.md) · [Prototype](../../../../epic-2/prototype/phase1-prototype.html) · [Prototype change checklist](../../../../epic-2/prototype/v3-update-checklist.md)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/70
