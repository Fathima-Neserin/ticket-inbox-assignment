# WHY.md

Short answers. Refer to your own files.

## Part A — what caused each bug

1. Compact view console error: The initial state read `localStorage` in the browser but used a default during server rendering. That made the server HTML differ from the browser's first render, causing a hydration error. Initialize with the same default in both places, then restore the saved density after hydration.
2. Quick search showing older results: Each keystroke started a fetch, but responses could arrive out of order and an older response could overwrite the latest results. The component now aborts superseded requests and only applies a response if its query sequence is still current.
3. Status reverting after reload: The select changed only its own uncontrolled DOM value, so the status pill never updated. The row now shares an optimistic status between the select and pill, rolls it back and shows an error on failure, and ticket data is no longer cached across requests, so reloads fetch the saved status.
4. Viewer seeing platform tickets: Quick search used one shared prototype API token instead of the logged-in user's token, so the API saw the same team for every request. Its in-memory cache was also keyed only by query and could reuse one user's results for another. The app now uses the server-held session token and does not share cached ticket results across users.
5. API token / sidebar badge:

## Questions

1. Which components use `'use client'`, and why can't each run on the server?
2. Where do refreshed tokens get written to cookies, and why there?
3. Three requests get `token_expired` at the same moment. What does your code do, step by step?
4. What didn't you finish, and what would you do next?
