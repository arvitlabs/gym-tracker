# L3 — Exercise clips and videos

**ID** GT-11

**Parent** [L2 — Phase 1 MVP](../../l2/phase-1-mvp.md)

**Board issue type** Epic

**Status** In review

**Iteration** Unset until sprint selection.

**Outcome** A user sees how an exercise moves while training and can open a full video, and we can change where either comes from at any time.

**Done when** Clips and video links show in the workout and the exercise guide, clips play offline, and a new source needs only new data.

**Scope** Source-neutral media storage, the saved MuscleWiki links, the first free movement clips, their display and offline copies. Our own full tutorial videos and an admin screen for media are later work.

**Draft task estimate** 19 focused hours. Refine during sprint selection.

**First end-to-end slice** Start a workout → the clip of the first exercise loops → open the guide → Watch on MuscleWiki.

## L4 tasks in dependency order

1. [GT-11.01 — Confirm the exercise media rules](l4-confirm-media-rules.md)
2. [GT-11.02 — Store exercise media from any source](l4-store-media-from-any-source.md)
3. [GT-11.03 — Add the first movement clips](l4-add-movement-clips.md)
4. [GT-11.04 — Show clips and video links](l4-show-clips-and-video-links.md)
5. [GT-11.05 — Keep clips available offline](l4-keep-clips-offline.md)
6. [GT-11.06 — Verify exercise media](l4-verify-exercise-media.md)

## Accepted rules

1. **Any source.** An exercise has a list of media. Screens use the purpose and format, never the source.
2. **Purpose.** A movement clip is a short form reminder. A guide is the full video.
3. **Links stay links.** MuscleWiki videos are opened on their site and never copied.
4. **Clips are ours to host.** Only files whose license allows it are added, with their origin recorded.
5. **Honest matches.** A clip that differs from our steps has a note. Without a match there is no clip.

## AI rules to apply

NestJS feature architecture, Prisma schema, migration and seeding rules, and backend testing. React feature boundary, composition, loading and error recovery, shared UI and accessibility rules. Read only the ones each task needs, starting from the shared `RULES-INDEX.md`.

[Current decisions](../../../../epic-3/epic-3-decisions.md) · [Workout and session contract](../../../../epic-3/workout-session-contract.md) · [Current spec](../../../../epic-1/Gym-Tracker-Spec-v3.md) · [Prototype](../../../../epic-2/prototype/phase1-prototype.html)

**GitHub issue** https://github.com/arvitlabs/gym-tracker/issues/92
