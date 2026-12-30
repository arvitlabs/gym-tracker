# L4 — Show trained muscles on a body map

**ID** GT-08.08

**Parent** [L3 — Progress, history and profile](l3-progress-history-and-profile.md)

**Board issue type** Task

**Status** In review

**Iteration** Unset until sprint selection. Proposed for Sprint 4 (December 31, 2026–January 13, 2027).

**Priority** Medium

**Estimate** 3 focused hours, draft for sprint sizing.

**Area** Frontend

**Scope** Add the front and back figure from prototype screen 14 to Workout Complete. Map each seeded muscle part to a region of the figure. Show primary muscles as main and secondary muscles as assist, using only exercises with logged activity. Keep the muscle names beside the figure.

**Depends on** GT-08.01 and GT-06.07.

## Acceptance criteria

- Given a finished workout, when its summary opens, then the figure highlights the primary and secondary muscles of the exercises that were logged, and no others.
- Given every muscle part in the published five-day plan, when it is trained, then it maps to a region or is listed by name when the figure has no region for it.
- Given a screen reader or a user who cannot tell the colors apart, when the summary is read, then the muscle names and their main or assist role are available as text.
- Given the phone is offline, when the summary opens, then the figure still appears.

## Verification

Verify the criteria through normal app and API entry points. Add acceptance and relevant risk checks with the implementation. Follow the selected AI rules. For screens, match the named prototype screen and accepted updates, reuse the shared header, theme tokens and existing shadcn/MUI components, and inspect 320px, 390px and desktop widths.

Workout Complete uses the figure from prototype screen 14. All 20 seeded muscle parts map to a region, checked against the seed file. A part without a region is still named. Names that share a muscle, such as the two triceps parts, appear once. The lower back has no seeded part, so it never lights up.

[Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Current decisions](../../../../epic-3/epic-3-decisions.md) · [Earlier goal rules](../../../../epic-3/archive/pre-2026-12-07/epic-3-decisions.md) · [Prototype](../../../../epic-2/prototype/phase1-prototype.html) · [Prototype change checklist](../../../../epic-2/prototype/v3-update-checklist.md)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/73
