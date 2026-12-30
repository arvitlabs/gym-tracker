# Backend

Story 3.1 defines the schema and data behavior for Gym Tracker.

- [Schema draft](prisma/schema.prisma)
- [Epic 3 decisions](../docs/app-plan/epic-3/epic-3-decisions.md)

Database setup, migrations, and execution checks are deferred.

## Local API

Install dependencies from the repository root. Run `npm run dev:backend` to start the API at `http://localhost:3000`; `GET /api/health` checks PostgreSQL and returns connected or HTTP 503 when unavailable. Set `PORT` to change the port and `FRONTEND_ORIGIN` to change the allowed browser origin. The API loads local environment files through Nest configuration.

## Local PostgreSQL connection

Copy `.env.example` to `.env` in `backend/` and replace the placeholder with your local PostgreSQL password. Keep that real file private; `.env` files are ignored by Git. The database is `gymTracker_dev`. Verify the connection with `npm run db:migrate --workspace @gym-tracker/backend` after the first migration is ready. Prisma CLI reads `DATABASE_URL` through `prisma.config.ts`.

## Account API

Successful login and refresh return HTTP 200 with the same success envelope. Its data contains `name`, `destination`, and `accessToken`. The refresh credential is delivered in a Secure, HttpOnly cookie. Invalid credentials or an expired refresh cookie return HTTP 401 with success false, null data, and an error containing code and message. Account sign-out returns 204. Login and signup each allow 30 requests per IP per minute.

Account routes use `/api/accounts`. Configure a distinct `ACCOUNT_SIGNING_KEY` per deployed environment (64 random hex characters). The local dev server can generate an ephemeral key. Until SMS verification is integrated, only development accepts the signup code `000000`. Existing local users must log in again after the route change because the refresh cookie path changed.

## Workout upload

`POST /api/workouts` saves one finished workout for the signed-in account. Sending the same workout again returns the first acknowledgment; the same ID with different content returns 409. The [workout session contract](../docs/app-plan/epic-3/workout-session-contract.md#upload-and-sync-lifecycle--gt-0701) describes the payload and rules.

Database sessions use UTC, because the Prisma adapter sends timestamps without a time zone. Rows written earlier by a server in another time zone keep the offset they were stored with.

## Workout history

`GET /api/workouts` lists the signed-in account's saved workouts, newest first, 20 at a time. Pass `before=<workout ID>` with the returned `next` value to continue.

`GET /api/workouts/<workout ID>` returns one saved workout with its recorded targets and sets. `GET /api/workouts/progress?today=YYYY-MM-DD&timeZone=<IANA zone>` returns the dates that count as workout days and the goals for this week, this month and last week. The [decision log](../docs/app-plan/epic-3/epic-3-decisions.md) defines the rules.

## Profile

`GET /api/profile` returns the details from onboarding and the active plan. `POST /api/profile` saves height, weight, age, goal and experience without changing the plan.
