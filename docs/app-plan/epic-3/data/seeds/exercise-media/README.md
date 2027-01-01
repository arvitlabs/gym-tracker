# Exercise media

`exercise-media-v1.json` lists the clips and videos of every exercise. The seed copies it to the database, also after the plan is published. The rules are under GT-11.01 in the [decision log](../../../epic-3-decisions.md).

| Field | Meaning |
| --- | --- |
| `exerciseId` | Exercise ID from the gym library. |
| `purpose` | `MOVEMENT` for a short form reminder, `GUIDE` for the full video. |
| `format` | `VIDEO` or `IMAGE` (also GIF) plays in the app. `LINK` opens the source's page. |
| `url` | An https address, or a path of a file in `frontend/public`. |
| `source` | Name shown to the user, as in “Watch on MuscleWiki”. |
| `posterUrl` | Optional still image shown before a clip plays. |
| `credit`, `creditUrl` | Credit to show when the license needs one. |
| `note` | How the media differs from our written steps. |

## Change or add a source

1. Check that the license allows this use. Link to the page if it does not allow copies.
2. Compare the movement with the written steps of the exercise.
3. Edit the entries. The first entry of each purpose is the one shown, and a later one is a spare. No code changes are needed.
4. Give a replaced file a new name, because phones keep saved clips by address.
5. Run `npm run db:seed:five-day --workspace @gym-tracker/backend`.

A clip from another site plays offline only if that site allows the app to download it (CORS).

The MuscleWiki fields in the gym library seed are the review notes from December 25, 2026. This file decides what the app shows.
