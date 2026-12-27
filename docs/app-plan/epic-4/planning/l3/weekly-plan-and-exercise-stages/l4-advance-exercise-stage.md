# L4 — Select the next progression target manually

**ID** GT-03.09\
**Parent** [L3 — Weekly plan and exercise stages](l3-weekly-plan-and-exercise-stages.md)\
**Board issue type** Task

**Scope** Let the user explicitly select Use next target and apply the selection with Save progression. Preserve previous target IDs, completed workout prescriptions and credits. Reaching the session goal never advances automatically.

**Depends on** [Exercise progression](l4-show-exercise-stages.md) and target-linked workout history for historical verification.

## Acceptance criteria

- Given a next target exists, when the user selects Use next target and saves online, then it becomes current and earlier workout history and credits keep their previous target references.
- Given the user reaches the session goal, the current target stays selected until they advance manually.

Exercise-stage changes between muscle-track exercises are a separate confirmed action on Exercise details. Workout draft integration and awarding credits through the logging flow remain dependent on the workout logging feature.

[Plan screens](../../../../../outdated/pre-dec-7/phase1-build-notes.md#plan-dedicated-planning-space-separate-from-logging) · [Plan and stage decisions](../../../../epic-3/archive/pre-2026-12-07/epic-3-decisions.md#schema-v1--initial-implementation)
