# L4 — Edit exercise stage targets

**ID** GT-03.07\
**Parent** [L3 — Weekly plan and exercise stages](l3-weekly-plan-and-exercise-stages.md)\
**Board issue type** Task

**Scope** Save target sets, reps, weight in kg, and sessions to stay online. Support entering the starting weight and distinguish unset weight from an explicit zero.

**Depends on** [Exercise stages](l4-show-exercise-stages.md) and the active workout integration for in-session edits.

## Acceptance criteria

- Given a user enters valid targets including 0 kg, when they save online, then the targets persist under the same stage ID.
- Given a workout is running, when the user edits a target, then that workout keeps its original targets and the next workout uses the new ones. Changed by the user on December 31, 2026.

[Plan screens](../../../../../outdated/pre-dec-7/phase1-build-notes.md#plan-dedicated-planning-space-separate-from-logging) · [Plan and stage decisions](../../../../epic-3/archive/pre-2026-12-07/epic-3-decisions.md#schema-v1--initial-implementation)
