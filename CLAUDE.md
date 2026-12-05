# California Camp Manager

Satirical multiplayer browser game. **Read `GAME_DESIGN.md` before doing anything**: it is the
shared source of truth and tags every decision as [CONFIRMED], [PROPOSED] or [OPEN].

Rules for every assistant working here:
- Several people (each with their own Claude) work on this repo. Pull first; keep commits small.
- `main` is the shared, official branch. Before starting, merge the latest `origin/main` into
  your working branch. When a piece of work is done, it goes into `main` through a pull request.
  Never push to `main` directly without your user's permission.
- Never present a [PROPOSED] or [OPEN] item as confirmed. Ask the user when an [OPEN] item blocks you.
- Update `GAME_DESIGN.md` (and its changelog) whenever a design decision changes.
- The Kan'adians resemble moose, but no in-game text may ever say "moose", "meese" or "elk".
- Animations for humans and Kan'adians are rotations and stretches of sprites only.
