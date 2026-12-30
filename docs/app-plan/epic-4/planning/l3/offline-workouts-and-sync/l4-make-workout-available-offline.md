# L4 — Make the app and downloaded workout available offline

**ID** GT-07.02

**Parent** [L3 — Offline workouts and sync](l3-offline-workouts-and-sync.md)

**Board issue type** Task

**Status** Done

**Iteration** Sprint 3 (December 17–30, 2026)

**Priority** High

**Estimate** 4 focused hours, draft for sprint sizing.

**Area** Frontend and backend as needed for this outcome.

**Scope** Add or reuse the PWA offline app shell and store the workout's required plan, track, stage, and instruction data after online setup. Use the existing offline plan representation where compatible. Resolve content versioning under the accepted session contract.

**Depends on** GT-07.01, GT-06.02, and GT-03.03 offline plan data. Use the accepted gym release content.

## Acceptance criteria

- Given the app and workout were downloaded online, when the user reopens without internet, then the app and required workout data are available.
- Given required content was never downloaded, when the user tries to open it offline, then the app explains that a connection is required.
- Given demo media cannot load offline, when the session opens, then recorded instructions and logging controls remain usable.

## Verification

Verify the criteria through normal app/API entry points. Add acceptance and relevant risk checks with implementation. For UI work, match the current prototype and accepted updates, reuse shared controls and typography, and inspect 320px, 390px, and desktop widths. Decision tasks produce an accepted decision record.

The production build was checked against the real API and a temporary database. After one online visit, Today, the active workout, the exercise guide with its instructions, and the summary reopened with no connection. Today and Plan explain that a connection is needed when nothing was downloaded. Demo media is still a placeholder, so there is no media file to fail offline yet.

[Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Current decisions](../../../../epic-3/epic-3-decisions.md) · [Risk review](../../../../epic-3/epic-3-risk-review.md) · [Prototype change checklist](../../../../epic-2/prototype/v3-update-checklist.md)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/55
