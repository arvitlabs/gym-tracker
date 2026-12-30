# Sprint 3 worklog

**Dates** December 17–30, 2026

**Remaining allocation at November 22 baseline** 50 hours.

**Sprint goal** Verify that the December 25 five-day gym template and exercise library can be imported twice without duplicates, with the same day, section and item order each time.

**Midpoint review** December 23, 2026 — plan Sprint 4.

[Release baseline](../../../epic-4/first-release-plan.md) · [Entry format and logging rules](../README.md)

## December 25 planning review

[GT-04.02](https://github.com/arvitlabs/gym-tracker/issues/29) · [Sprint board](https://github.com/orgs/arvitlabs/projects/2/views/7)

Sprint 2 carried over the seed, generation, result and week tasks. The account and questionnaire changes are in review in PR #41. The result screen uses sample data. The December model moves exercise selection into tracks and stages, so the original workout logging and sync forecast depends on the revised schema.

Assume about 21 focused hours for December 25–30 using the 25-hour weekly baseline. Actual availability is unconfirmed. Reserve 3 hours for reviewing the integration and 2 hours for unexpected work.

| Selected ticket | Priority | Estimate | Blocking dependencies |
| --- | --- | ---: | --- |
| [GT-02.05 — five-day gym portion](https://github.com/arvitlabs/gym-tracker/issues/14) | High | 16 h | Review the December library, tracks and template against Prisma. Confirm ID mapping, STEP equipment, dose fields, flag behavior, duplicate handling and versioning before migration. |

Allow 4 hours for the schema and content review, 5 for migration work, 5 for the repeatable import and 2 for verification. If decisions remain open, finish the data validation and record the blockers before moving on to migration. Keep GT-02.05 open for the remaining template scope.

Verify the import against an isolated database. Check the 88 exercises, 20 gym tracks, 45 stages, five days, 15 sections and 98 items, including conditional rows, against the [revision 2 files](../../epic-3/data/seeds/v1-r2-2026-12-25/README.md). Check that rerunning preserves IDs and ordering. The 43 pending demonstration links can stay null.

Next in dependency order are GT-02.06 for first-plan generation, GT-02.07 for the saved result and GT-03.01 for the active week. Reassess these for Sprint 4 once the import is verified.

## GT-02.05 · Five-day gym seed verification

The five-day importer was run twice in an isolated PostgreSQL database starting with the Chest + Abs draft. Existing IDs were preserved and both runs produced identical catalog rows and ordering. Verified 88 exercises, 20 tracks, 45 stages, five days, seven focus groups, 15 sections and 98 items. The 29 conditional items are retained for later personalization. From `backend/`, run `npm run db:generate` and `npm run db:seed:five-day` to update the local draft. All five migrations were already applied to the development database.

## GT-02.06 · December 25 — Generate the first plan

Approved the five-day gym template v1 for local development. The user's schedule references published days and each track starts at Stage 1. Plan generation saves the profile, schedule and progress together. A retry returns the existing active plan. Conditional items stay hidden. Personal reordering remains a later task.

Verified simultaneous submissions, retries, unavailable templates, account isolation and unchanged template days in disposable PostgreSQL. Checked review error recovery, result reload and navigation at phone widths and desktop. Apply the personal plan day reference migration before using the new endpoint.

## Sprint 3 release-target scope — December 28, 2026

Keep January 13 as the release target. The user selected the full GT-06 and GT-07 scope for Sprint 3 and will complete as much as possible by December 30.

### Existing work to finish or verify

- GT-02.05 five-day gym seed portion and GT-02.07 saved Plan Result remain in progress.
- GT-03.01–GT-03.09 are in review. Verify their acceptance criteria and resolve findings before closing them.
- Review outstanding GT-01 and onboarding work carried under earlier iterations. Their current board assignments remain as recorded.

### Added to Sprint 3

Both parent Epics and all 16 child Tasks are assigned to Iteration 3 as Todo.

- [GT-06 — Today and workout logging](https://github.com/arvitlabs/gym-tracker/issues/44), including GT-06.01–GT-06.08. Draft task estimate totals 26 hours.
- [GT-07 — Offline workouts and sync](https://github.com/arvitlabs/gym-tracker/issues/53), including GT-07.01–GT-07.08. Draft task estimate totals 30 hours.

The full new batch totals 56 draft hours. This is the release-target scope selected by the user. Remaining availability has not been confirmed. Keep actual time in the daily entries and review any unfinished work at sprint end.

Work in dependency order. Start with GT-06.01 and GT-07.01 to settle the session and offline lifecycle choices. Then deliver Today, session creation and logging, account-scoped persistence, completion, authenticated ingestion, retries, and recovery verification. UI navigation and timer work can proceed as their dependencies become available.

**Sprint-end target** A complete gym workout can be started, logged, finished, reopened offline, and synced once after reconnecting. Existing plan behavior passes review. Resolve new issues against the acceptance criteria.

**Remaining release planning** History, progress, and profile still need their L3/L4 breakdown. The original baseline also expected some of those screens to begin in Sprint 3. Plan that follow-on work after this selected GT-06/GT-07 batch. GT-05.09 shared testing remains paused until the user resumes it, so the deployed end-to-end release check remains dependent on that environment.

Record achieved outcomes and carryover on December 30, then update the forecast for the January 13 target. Actual effort comes from logged sessions.

## Daily entries

Add each session using the [daily entry format](../README.md#daily-entry).

## Weekend totals

At the weekend, record the total time for each L3 and update the [release comparison](../../../epic-4/first-release-plan.md#estimate-versus-actual).
