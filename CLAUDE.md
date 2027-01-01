# Gym Tracker — Claude project conventions

@AGENTS.md

`AGENTS.md` holds the instructions shared by every coding assistant. This file adds project conventions and pointers for Claude. Put a rule in only one of them.

## Shared AI rules

Before changing code, use the central AI rules in `/Users/alluririshivarma/Documents/GitHub/ai-rules`. Start with `RULES-INDEX.md`, open the NestJS or React index, then read only the rules the task needs. `AGENTS.md` has the full selection steps. The rules are drafts, so settled project decisions win.

## Where things are

- **Decisions:** `docs/app-plan/epic-3/epic-3-decisions.md`.
- **Workout and session contract:** `docs/app-plan/epic-3/workout-session-contract.md`.
- **Choices made against the shared AI rules:** `docs/ai-rule-decisions.md`. Record new ones there.
- **Spec and data model:** `docs/app-plan/epic-1/Gym-Tracker-Spec-v3.md` and `docs/app-plan/epic-3/data/model/v1-2026-12-07/`. The decision log wins where they differ.
- **Exercise clips and videos:** `docs/app-plan/epic-3/data/seeds/exercise-media/`. Its README explains how to add or change a source. Screens use the purpose and format, never the source name.
- **Tasks:** `docs/app-plan/epic-4/planning/l3/<epic>/`, one `l3-` overview and one `l4-` file per task.
- **Known gaps:** `docs/app-plan/epic-4/planning/follow-ups.md` lists open decisions and work left out so far.
- **Prototype:** `docs/app-plan/epic-2/prototype/phase1-prototype.html`, with `v3-update-checklist.md` listing where it is out of date. Its streaks, sample exercises and summary values are placeholders.
- Files under `outdated/` and `archive/` are history.

`docs/project-status.md` dates from December 7 and predates GT-02.05 onward. Use the L4 files, git log and board for progress.

## Work items, branches and commits

- IDs are `GT-<epic>` (L3) and `GT-<epic>.<task>` (L4). Follow `docs/app-plan/epic-4/work-item-hierarchy.md`. The `[E]`/`[S]`/`[BE]`/`[FE]` prefixes and branch names in the shared scrum-board rule belong to Workflow Hub.
- `dev` is the integration branch and PR base. Use one branch per epic; agent branches use `codex/<epic-slug>`.
- Commit as `type(GT-06.04): summary`.
- Keep the L4 file's status and verification notes current. The GitHub issue and board are separate copies, so say when they disagree.
- Mark a task Done only when all its acceptance criteria pass.

## Domain rules that are easy to break

- **Exercise progression** is the editable per-set targets for one user and exercise. Prisma names it `ExerciseStage`.
- **Exercise stage** is the exercise choice within a muscle/location track. Prisma names it `TrackStage`. Keep the two separate.
- Every new track starts at Stage 1, whatever the user's experience. Moving stage is manual and confirmed.
- Release 1 is gym-only and skips plan items that have a visibility flag. Rest days suggest walking and create no session.
- Unset weight (`null`) differs from `0` kg. Targets differ from actual values.
- One unfinished workout per account lives in IndexedDB until Finish or explicit discard. Only finished workouts upload.
- A workout is a snapshot. Later plan, target or stage changes must not alter it.
- Scope every protected read, write and local record to the account.

## Code patterns

- Backend features live in `backend/src/features/<feature>/`: controllers handle HTTP, services hold business rules, and `persistence/` owns Prisma queries. DTOs validate input.
- JSON responses use `{ success, data, error }`, applied globally. Feature errors go in `features/<feature>/errors/`, shared ones in `shared/errors/`.
- Browser storage uses Dexie, keyed by `userId`. Service worker caching covers the UI only, never authenticated API responses.
- Read the connection from `frontend/src/lib/connection.ts` or `useConnection`, never from `navigator.onLine`. `onReconnect` runs work after the server answers again.
- Ship each schema change with its migration. Existing migration folders run up to `20270101140000`, so check that a new folder sorts after the latest one; Prisma's generated timestamp may not.

## Checks

- `npm run format:check`, `npm run lint` and `npm test` are independent; run them at the same time.
- `npm test` builds both apps, creates and drops a temporary PostgreSQL database, then runs the backend and Playwright tests. It needs local PostgreSQL and `backend/.env`.
- Playwright uses fixed ports 3101 and 4174, so run one browser suite at a time.
