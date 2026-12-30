# Follow-ups from the GT-03, GT-06 and GT-07 reviews

Noted December 30, 2026. These items were left out of the merged work on purpose. They have no work item IDs unless one is named.

## Decisions needed first

1. **Editing targets during a workout.** The workout session contract and GT-03.07 say the remaining sets take the new targets. `CLAUDE.md` says a started workout never changes. The app currently leaves the workout as it was.
2. **Changing exercise stage during a workout.** The contract requires an agreed rule for the unfinished part. The action is hidden in a running workout until then.
3. **Workouts the server permanently rejects.** They stay on the phone and can be retried, but the user cannot remove them.
4. **Losing the connection during a session refresh.** The server replaces the refresh token before the phone receives the new one. If the reply is lost, the old token no longer works and the user must sign in again. Workouts stay on the phone. Accepting the previous token for a limited time would avoid this, but it changes the accepted session rules.

## Not built yet

- The round Start button in the bottom navigation. It is disabled.
- "Use this workout today" on Plan. It is disabled. It must ask before replacing an unfinished workout.
- Personal bests, body-weight logging and workout reminders. GT-08.01 leaves them for a later release.
- Exercise videos and movement GIFs. Placeholders are shown. Check that a workout stays usable when media cannot load offline.

## Checks and upkeep

- Test the full workout flow on a physical phone. Checks so far used Chromium at phone sizes.
- Timestamps saved before the UTC fix by a server outside UTC keep their local offset. Decide whether any existing data needs correcting.
- Some account and onboarding screens still use fixed color values instead of the shared theme tokens, including the lime "Forgot password?" link.
- Update the GitHub board to match the task files.
