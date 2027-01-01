# L4 — Show clips and video links

**ID** GT-11.04

**Parent** [L3 — Exercise clips and videos](l3-exercise-media.md)

**Board issue type** Task

**Status** In review

**Iteration** Unset until sprint selection.

**Priority** High

**Estimate** 5 focused hours, draft for sprint sizing.

**Area** Frontend

**Scope** Replace the placeholders in the workout and the exercise guide. Choose the display from the format, never from the source.

**Depends on** GT-11.02 and GT-11.03.

## Acceptance criteria

- Given a movement clip, when the exercise is open in a workout or the guide, then it loops silently and can be paused.
- Given a video link, when the user taps it, then the source page opens outside the app and the workout is kept.
- Given a hosted video, image or link from any other source, when it is the saved media, then it shows without a code change.
- Given reduced motion is set on the phone, when a clip is shown, then it waits for Play.
- Given no media, or a clip that cannot load, when the exercise is open, then a clear message shows and logging still works.

## Verification

Verify the criteria through normal app and API entry points. Add acceptance and relevant risk checks with the implementation. Follow the selected AI rules.

Browser tests cover an image, hosted video and link from made-up sources, a note, credit, reduced motion, missing and broken media, and logging with a broken clip. Screens were inspected in Chrome at 320px, 390px and desktop.

[Current decisions](../../../../epic-3/epic-3-decisions.md) · [Workout and session contract](../../../../epic-3/workout-session-contract.md) · [Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Prototype](../../../../epic-2/prototype/phase1-prototype.html)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/96
