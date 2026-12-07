# Radar V2 prototype — recovery kit

This folder rebuilds client/apps/radar-proto after the local folder was lost.

- CLAUDE.md — the last version shared on 24 Nov 2026.
- reference/lab-build/ — the last deployed build (newer than CLAUDE.md), with a readable copy and BUILD-GUIDE.md. This is the main reference.
- data/, public/pages/ — the original mock data and document pages.
- PROMPTS-AFTER-24-NOV.md — the changes asked after CLAUDE.md; some are already in the build.

How to use it:
1. Copy this folder into your clone of freeda-so/ai-compliance as client/apps/radar-proto/.
2. Download from the Vercel deployment the files listed in reference/lab-build/BUILD-GUIDE.md (pages, images, middleware.js, index.html) into reference/lab-build/.
3. Open Claude Code at the root of the repo and give it the prompt below.

Prompt:

    I lost the source of client/apps/radar-proto. Rebuild it as a Vite + React + TanStack Router app on @repo/ui, like before.
    - The main reference is reference/lab-build/: read BUILD-GUIDE.md first, then app-readable.js and app-data-readable.js. Rebuild each route listed there so it behaves and reads like the build (same texts, same data, same flows). Reuse the build's images, pages and middleware.js.
    - Use CLAUDE.md for the intent and the rules, but where the build differs, the build wins (it is newer).
    - Put the data back in data/ as JSON files, taken from app-data-readable.js.
    - Then go through PROMPTS-AFTER-24-NOV.md and apply only what the build does not already do.
    - Run the app and compare it screen by screen with the build (serve reference/lab-build as a static site to compare).
    - Update CLAUDE.md so it describes the rebuilt app.
    Only edit files inside client/apps/radar-proto. Commit to the local branch radar-proto after each step, do not push.
