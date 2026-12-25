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

## Daily entries

Add each session using the [daily entry format](../README.md#daily-entry).

## Weekend totals

At the weekend, record the total time for each L3 and update the [release comparison](../../../epic-4/first-release-plan.md#estimate-versus-actual).
