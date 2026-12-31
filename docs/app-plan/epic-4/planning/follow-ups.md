# Follow-ups from the GT-03, GT-06 and GT-07 reviews

Noted December 30, 2026. These items were left out of the merged work on purpose. They have no work item IDs unless one is named.

## Not built yet

- Staying signed in after a lost session refresh. Decided December 31, 2026. It needs a database migration.
- Removing finished workouts from the phone after 7 days when uploaded and 14 days when not. Decided December 31, 2026. Offline monthly progress also needs the last result from the server, because fewer copies stay on the phone.
- Changing exercise stage during a workout. Decided December 31, 2026. The action is hidden until it is built.
- The round Start button in the bottom navigation. It is disabled.
- "Use this workout today" on Plan. It is disabled. It must ask before replacing an unfinished workout.
- Personal bests, body-weight logging and workout reminders. GT-08.01 leaves them for a later release.
- Exercise videos and movement GIFs. Placeholders are shown. Check that a workout stays usable when media cannot load offline.

## Checks and upkeep

- Test the full workout flow on a physical phone. Checks so far used Chromium at phone sizes.
- Timestamps saved before the UTC fix by a server outside UTC keep their local offset. Decide whether any existing data needs correcting.
- Some account and onboarding screens still use fixed color values instead of the shared theme tokens, including the lime "Forgot password?" link.
- Update the GitHub board to match the task files.
