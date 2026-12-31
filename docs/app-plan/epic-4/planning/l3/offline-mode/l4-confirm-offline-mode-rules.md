# L4 — Confirm the offline mode rules

**ID** GT-09.01

**Parent** [L3 — Offline mode and staying signed in](l3-offline-mode.md)

**Board issue type** Task

**Status** In review

**Iteration** Unset until sprint selection.

**Priority** High

**Estimate** 1 focused hours, draft for sprint sizing.

**Area** Planning with frontend and backend impact

**Scope** Record the user's choices for offline mode, what the phone stores, session refresh and exercise-stage changes in the decision log with acceptance examples.

**Depends on** The GT-07 upload rules and GT-08 progress rules.

## Acceptance criteria

- Given the user's answers of December 31, 2026, when the review is complete, then the decision log states what offline mode allows, what the phone always keeps, and when each copy is removed.
- Given the new rules replace earlier ones, when the log is updated, then it names the rules they replace.

## Verification

Verify the criteria through normal app and API entry points. Add acceptance and relevant risk checks with the implementation. Follow the selected AI rules. Match the existing screens, reuse the shared header, theme tokens and existing shadcn/MUI components, and inspect 320px, 390px and desktop widths.

Settled with the user on December 31, 2026 and recorded in the decision log.

[Current decisions](../../../../epic-3/epic-3-decisions.md) · [Workout and session contract](../../../../epic-3/workout-session-contract.md) · [Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Prototype](../../../../epic-2/prototype/phase1-prototype.html)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/76
