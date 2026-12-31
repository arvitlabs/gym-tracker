# Gym Tracker decisions on shared AI rules

Use this log when a central rule leaves a choice open or Gym Tracker adapts it. Rule paths below are relative to the central ai-rules repository identified in [AGENTS.md](../AGENTS.md). The [application decisions](app-plan/epic-3/epic-3-decisions.md) cover product behavior.

| Central rule and guidance | Gym Tracker decision and reason | Implementation status |
| --- | --- | --- |
| `backend-nestjs/01-architecture/data-layer-placement-rules.md` allows direct use of a shared database provider for simple access and feature-owned repositories for more complex persistence. | Use an account repository for user queries, session persistence and atomic database operations. Shared infrastructure owns the connection lifecycle. The account service owns password checks and sign-in decisions. | Implemented. The account repository and health check share one Nest-managed Prisma client. Verified signup, duplicate signup, login, concurrent refresh, and device-specific logout against PostgreSQL. |
| `backend-nestjs/02-api/api-response-contract-rules.md` requires consistent HTTP statuses and documented response shapes. The envelope is a project choice. | Adopt `{ success, data, error }` for backend JSON responses. Keep HTTP status meaningful and the refresh credential in its cookie. Successful responses set error to null. Failed responses set data to null. | Implemented globally for JSON endpoints through a shared interceptor and exception filter. Logout returns HTTP 204. |
| `backend-nestjs/02-api/authentication-session-rules.md` calls for server-side validation, expiry and revocation. | Personal accounts use a short-lived access token in memory and a rotating refresh credential in an HttpOnly cookie. A normal logout revokes one device. | Implemented for development. Deployment-specific browser settings remain open. |
| `frontend-react/04-ui-styling/shared-ui-and-design-token-rules.md` recommends reusable controls and shared style tokens. | Use shadcn/ui and Material UI with Tailwind. Material UI uses the shared application theme and Tailwind CSS layer integration. Keep responsive type sizes in named tokens so account screens and future screens share the same mobile defaults. | Implemented in the frontend. |

The central React feature-boundary rule recommends grouping related screens, controls and data by feature. Gym Tracker uses the `pages/`, `components/` and `data/` convention recorded in AGENTS.md and keeps temporary signup state separate from session access.

Gym Tracker's login response distinguishes an unknown account from an incorrect password, as requested for the sign-in UI. This reveals whether a phone number has an account and is a project-specific security decision to revisit before release. Development recovery uses the fixed code and is disabled outside development. A successful reset changes the security stamp and revokes refresh tokens in one transaction. The SMS verification task remains paused.

On offline sign-out, Gym Tracker immediately clears its in-memory access token and records a local sign-out marker to prevent automatic refresh after reload. The HttpOnly refresh cookie can only be cleared by the server response, so an unreachable server leaves revocation unconfirmed. A successful later sign-in replaces the cookie and clears the marker. Signing out with an unfinished or unsynced workout asks for confirmation; those workouts stay on the phone, hidden until the same account returns.

## Custom error ownership

The central NestJS exception-handling and API-response rules require safe messages, meaningful HTTP statuses and translation at the transport boundary. They leave the error catalog and folder layout to the project.

Gym Tracker groups custom errors by what the failure means. A feature owns its business errors and their HTTP mappings in `features/<feature>/errors/`. For example, the account repository translates the phone uniqueness violation into `PhoneAlreadyRegisteredError` and preserves the database cause. Any caller can let it reach the global filter.

An error that has the same meaning across features belongs in `shared/errors/`. Its public status and message belong in `shared/http/shared-error-responses.ts`. For example, a protected operation that requires a valid session can raise `AuthenticationRequiredError`. The application registry combines shared and feature mappings. The global filter translates them once and retains the existing public HTTP status names in `error.code`. Unexpected failures follow the filter’s safe 500 fallback.

## Candidates for the central rules

- Add an optional two-scope error catalog example to `backend-nestjs/05-cross-cutting/exception-handling-rules.md` showing a feature-owned conflict, a shared authentication failure, and one HTTP filter consuming both.

- Once the account refactor is verified, consider adding a small NestJS example showing one shared database provider and a feature-owned transaction that creates both an account and its session.
- Once the response contract is verified with the frontend, consider adding the envelope as an optional NestJS example, including a 401 failure.
- For future entries, record the source rule, local choice, reason and implementation status. Promote a choice to the central rules only where it also helps other projects.

## Exercise progression and exercise stages

The application calls sets, reps, weights and saved target steps “Exercise progression”. “Exercise stages” means the ordered exercise choices within a muscle/location track and is shown in exercise details. Advancement is manual and confirmed. Progression targets belong to user + exercise. Changing an exercise stage keeps earlier exercise progression and history.

The approved prototype permits different targets for each set. ExerciseTargetSet stores these as rows linked to the existing ExerciseStage record, whose ID remains stable for historical references. Existing targets are backfilled from their former uniform sets/reps/weight fields. The API maps these internal names to targets. Starting reps and set count come from the current track or fixed exercise prescription, weight starts unset, and the prototype supplies a four-session default that the user can edit.

Restoring the default creates a new target and selects it after Save. Earlier targets and credits remain available. Workout draft updates and session-credit creation depend on the workout logging feature. This implementation reads existing credits and does not manufacture completed sessions.

## Lost refresh replies

`backend-nestjs/02-api/authentication-session-rules.md` asks for atomic rotation, defined concurrent refresh behavior and reuse detection. A phone in a gym can lose the reply that carries its new token, which would sign the user out.

Gym Tracker keeps issued replacements as pending hashes. The used token stays valid until the phone proves it received a replacement, by refreshing with it or by making a request with the access token from the same reply. That retires the older token. Two refreshes at once both leave a working session. Expiry, sign-out, password reset and the security stamp end every token of the session. The accepted cost is that a copied token stays usable until the phone uses its replacement. Older tokens are refused, but their reuse does not end the session.
