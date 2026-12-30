# Follow-ups from the GT-03, GT-06 and GT-07 reviews

Noted December 30, 2026. These items were left out of the merged work on purpose. They have no work item IDs unless one is named.

## Decisions needed first

1. **Today after a finished workout.** Today still says the workout is ready and offers Start, so the same workout can be logged twice in a day. No current document has a rule for this. Suggested: show it as done, with a link to the summary. Planned in GT-08.01 and GT-08.05.
2. **Editing targets during a workout.** The workout session contract and GT-03.07 say the remaining sets take the new targets. `CLAUDE.md` says a started workout never changes. The app currently leaves the workout as it was.
3. **Changing exercise stage during a workout.** The contract requires an agreed rule for the unfinished part. The action is hidden in a running workout until then.
4. **Workouts the server permanently rejects.** They stay on the phone and can be retried, but the user cannot remove them.

## Not built yet

- The round Start button in the bottom navigation. It is disabled.
- "Use this workout today" on Plan. It is disabled. It must ask before replacing an unfinished workout.
- The Progress tab. It is disabled. Planned in GT-08.
- Streaks, personal bests and the body map on Today and the workout summary. These need accepted rules first.
- Exercise videos and movement GIFs. Placeholders are shown. Check that a workout stays usable when media cannot load offline.

## Checks and upkeep

- Test the full workout flow on a physical phone. Checks so far used Chromium at phone sizes.
- Timestamps saved before the UTC fix by a server outside UTC keep their local offset. Decide whether any existing data needs correcting.
- Some account and onboarding screens still use fixed color values instead of the shared theme tokens, including the lime "Forgot password?" link.
- Update the GitHub board to match the task files.
