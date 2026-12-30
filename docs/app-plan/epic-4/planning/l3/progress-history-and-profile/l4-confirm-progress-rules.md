# L4 — Confirm the progress, history and profile rules

**ID** GT-08.01

**Parent** [L3 — Progress, history and profile](l3-progress-history-and-profile.md)

**Board issue type** Task

**Status** In review

**Iteration** Unset until sprint selection. Proposed for Sprint 4 (December 31, 2026–January 13, 2027).

**Priority** High

**Estimate** 2 focused hours, draft for sprint sizing.

**Area** Planning with frontend and backend impact

**Scope** Ask the user to settle the open questions listed in the epic and record the answers in the decision log. Reconcile the December spec's streaks and freezes with the earlier workout-day goals. Define which workouts count, when a target is hit, what Today shows after a finished workout, and which profile fields can be edited. Update the prototype checklist where the accepted screens differ.

**Depends on** The upload contract from GT-07.04.

## Acceptance criteria

- Given the spec, the earlier decisions and the prototype disagree on streaks, when the review is complete, then one rule is recorded with examples for a rest day, a missed day, two workouts in one day and a workout across midnight.
- Given a workout is only partly completed, when the rules are applied, then the decision log states whether that date counts and whether each exercise hit its target.
- Given a prototype element is left out of this release, when planning is complete, then the decision log names it.

## Verification

Verify the criteria through normal app and API entry points. Add acceptance and relevant risk checks with the implementation. Follow the selected AI rules. For screens, match the named prototype screen and accepted updates, reuse the shared header, theme tokens and existing shadcn/MUI components, and inspect 320px, 390px and desktop widths.

Settled with the user on December 30, 2026. The decision log records the rules with examples, and the prototype checklist lists what changes and what is left out.

[Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Current decisions](../../../../epic-3/epic-3-decisions.md) · [Earlier goal rules](../../../../epic-3/archive/pre-2026-12-07/epic-3-decisions.md) · [Prototype](../../../../epic-2/prototype/phase1-prototype.html) · [Prototype change checklist](../../../../epic-2/prototype/v3-update-checklist.md)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/66
