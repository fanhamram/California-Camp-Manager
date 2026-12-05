# California Camp Manager: Game Design Doc

> A satirical multiplayer management game. This file is the shared source of truth for
> everyone working on the project, people and AI assistants alike. Keep it up to date when
> decisions change.
>
> Original design doc: https://docs.google.com/document/d/1HOb7ebvZLaiw4nSPxzRR5sT61Bz7c9nhUtIwLn3Acr4/edit

Each item below is tagged:

- **[CONFIRMED]**: decided by the game's creator.
- **[PROPOSED]**: a reasonable default, not yet approved. Change it freely.
- **[OPEN]**: still needs an answer from the creator.

---

## 1. Premise [CONFIRMED]

You manage a **California Camp** for political dissidents. You train them to be the ultimate
**meat shields** against the alien **Kan'adian** invasion. You build up heavy industry
(chemical plants, shell foundries, cube milk factories) to arm your dissidents and stretch
their lifespan by **precious seconds**.

- The tone is **satire**: absurd, deadpan, over the top.
- The Kan'adians **resemble moose (meese)**, but the game **never says so**. No text, name,
  tooltip or line of dialogue may mention moose, meese or elk.

## 2. Your Boss: Garry Newitch [CONFIRMED]

**Glorious Eternal King-Emperor of the Sun Lands: Garry Newitch** leads the camp system
and is **your boss**.

- **If you anger him, he empowers the Kan'adians.** [CONFIRMED]
- He has an **Evil version** and a **Good version**.

### Look [CONFIRMED: reference art in `art/reference/`]

| | Good Garry (`garry-newitch-good.webp`) | Evil Garry (`garry-newitch-evil.webp`) |
|---|---|---|
| Build | Heavyset, round face, double chin | Same |
| Hair | Grey, slicked back | Same |
| Crown | Gold crown with blue sapphires | Same crown |
| Outfit | Dark navy suit, white shirt, navy tie | Purple imperial robe with gold embroidered trim and a gold brooch |
| Face | Calm, slight smile, official-portrait pose | Black eyepatch over his right eye, **glowing red** left eye, red stitched scars across his face, stern scowl |
| Setting | Official portrait: US and California flags behind him | The camp at night: watchtowers, barbed wire, wooden barracks, floodlights, storm clouds |

**Pixel-sprite notes** [PROPOSED]: keep the silhouette identical between versions (big round
body, grey hair, gold crown with blue pixels) so players recognize him instantly. Swap only:
navy suit → purple robe with gold trim, add the eyepatch, a single bright-red eye pixel, and
red scar lines. The red eye can pulse (a scale change, which fits the rotation/stretch rule).

### Proposed mechanics [PROPOSED]

- **Approval meter (0–100)**, shared by the whole camp.
- **Good Garry** is shown while approval is high and **Evil Garry** while it is low. This is
  how the game uses the two reference images.
- **Things that raise approval:** meeting production quotas, buying lots of precious seconds,
  tribute payments, building monuments in his honor, obeying his edicts.
- **Things that lower approval:** missing quotas, ignoring edicts, letting the wall take
  damage, idle factories, plus random mood swings.
- **Edicts:** Garry sends timed demands, such as "Ban gas stoves in the camp within 60
  seconds", "Raise the cube milk tax", or "Produce 50 shells by the next wave". Obey and
  approval goes up. Ignore and it goes down.
- **When approval drops low, Garry empowers the Kan'adians.** He "accidentally" leaks wall
  schematics, sends them a trade deal (better armor), or grants them a sanctuary permit
  (extra spawns). The lower the approval, the stronger the effect.
- **When approval is maxed out**, Good Garry may grant a boon, such as a surplus shipment or
  a temporary buff.

### Open questions [OPEN]

- The original doc lists Garry under **Tier 3 weapons**. Is he also something you can
  deploy, for example a once-per-game "summon the King-Emperor" at max approval, or is he
  only the boss?
- Is Garry an on-screen character during play (in his palace, giving speeches), or does he
  appear only through messages and edicts?
- Is approval shared by the whole camp in multiplayer, or tracked per player (so players
  compete for his favor)?

## 3. Art Direction [CONFIRMED]

- **Simple pixel art.**
- **The only animations** for humans and Kan'adians are **rotations and stretches** of the
  sprites. There is no frame-by-frame animation.
  - Walking: squash and stretch on a sine wave.
  - Attacking: a quick lean (rotation).
  - Dying: rotate to lying flat, then fade.
- Buildings and effects (smoke, explosions) can be simple too. [PROPOSED]
- **Camp look** [PROPOSED, taken from the Evil Garry backdrop]: wooden barracks, watchtowers
  with floodlights, barbed-wire fences, muddy ground, grey storm sky. The camp could get
  darker and stormier as Garry's approval drops.

## 4. Weapons [CONFIRMED list, PROPOSED stats]

| Tier | Weapon | Notes |
|---|---|---|
| 1 | **Prison Shiv** | Melee. Cheap. |
| 1 | **Pipe Bomb** | Thrown, area damage. [PROPOSED] Single use. |
| 1 | **Blick** | A blick is a gun or pistol (slang). [PROPOSED] An unregistered street handgun: cheap, short range, unreliable. |
| 2 | **California Compliant Firearm** | [PROPOSED] Stronger but held back by its compliance features: 10-round fixed magazine, long "bullet button" reload, and a "waiting period" before Tier 2 unlocks. |
| 3 | **Nuclear Bomb** | [PROPOSED] Wipes the screen of Kan'adians **and** your own dissidents at the front. |
| 3 | **Garry Newitch** | Listed under Tier 3 in the original doc. See section 2 open questions. |

**The joke** [PROPOSED]: the camp gets real guns from the black market (Tier 1 Blick) before
the state lets it have legal ones (Tier 2), and the legal ones are deliberately worse in
annoying ways.

How tiers unlock [PROPOSED]: buy "permits" from the bureaucracy, each with a waiting period.
Garry's approval could also gate them.

## 5. Industry and Economy [PROPOSED unless noted]

Buildings mentioned in the original doc [CONFIRMED]: **Chemical Plant, Shell Foundry,
Cube Milk Factory.**

| Building | Produces | Used for |
|---|---|---|
| Tax Office | Funds | Building, recruiting |
| Shell Foundry | Steel / shells | Shivs, firearms, nukes |
| Chemical Plant | Chemicals | Pipe bombs, firearms, nukes |
| Cube Milk Factory | Cube Milk | Fortifies one dissident (+HP = more precious seconds) |
| Re-Education Center | Dissidents | Your meat shields |

- Buildings can be upgraded (levels 1–3).
- Kan'adian kills pay a bounty, and clearing a wave pays a bonus.

## 6. Core Loop [PROPOSED]

1. **Build phase** (timer): place and upgrade buildings, craft weapons, obey Garry's edicts.
2. **Wave phase**: dissidents automatically take the best weapon in the armory and march to
   the front. Fights resolve automatically. Kan'adians that get past them attack the camp
   wall.
3. Survivors return. Collect bounties. Garry reacts. Repeat with harder waves.

- **Score:** total **Precious Seconds Bought**, meaning the sum of every dissident's time
  alive at the front.
- **Lose condition:** the camp wall falls.

### Kan'adian units [PROPOSED]

Kan'adian Trooper (basic), Kan'adian Mountie (fast), Kan'adian Hoser Heavy (tank), and a boss
every 5 waves. Never call them moose.

## 7. Multiplayer [PROPOSED]

- **Co-op:** 1–4 players share one camp and one pool of resources, and each player gets a
  named cursor.
- **Real-time**, with the server as the single authority on game state.
- **[OPEN]** Is co-op the goal, competitive play, or both (e.g. rival camps that can make
  Garry angry at each other)?

## 8. Tech [PROPOSED]

- **Browser game:** HTML5 Canvas plus plain JavaScript ES modules, with no build step.
- **Shared simulation module** (`sim.js`) that runs **both** in the browser (solo mode, works
  from a static link) and in a **Node.js + WebSocket server** (multiplayer rooms).
- Clients send commands. The server runs the game at 20 ticks/s and broadcasts state at
  ~10/s. Clients smooth movement between updates.
- Placeholder pixel sprites are defined in code until real art exists.

## 9. Content Guidelines

- It's satire: punch at bureaucracy, regulations and politics, not at real private people.
- Garry Newitch is a fictional parody character.
- **Never mention moose.**

## 10. Collaboration Notes

- More than one person (each with their own AI assistant) works on this repo. **Pull before
  you start, and keep changes small and focused.**
- When you make or change a design decision, **update this file** and move the item from
  [PROPOSED]/[OPEN] to [CONFIRMED] only if the creator approved it.
- Record big decisions in the changelog below.

### Branch workflow

- **`main`** is the shared, official version of the project.
- Each assistant works on its own branch (for example `claude/...`).
- **Before starting work:** fetch, then merge the latest `origin/main` into your branch.
- **When a piece of work is done:** open a pull request into `main`, so the humans can take a
  quick look before it is merged.
- Don't push to `main` directly unless your user says to.
- To avoid merge conflicts, split work by area (e.g. one assistant on game logic, another on
  art and UI) and avoid editing the same lines of the same file at the same time.

## Changelog

- **2026-12-05:** Doc created from the original Google Doc plus creator clarifications:
  satire tone; "Blick" means a gun/pistol; Garry Newitch is the camp system's leader and
  your boss, and angering him empowers the Kan'adians.
- **2026-12-05:** Added Good and Evil Garry reference art (`art/reference/`) and a description
  of his look.
- **2026-12-05:** Created the shared `main` branch and added a branch workflow (section 10):
  work on your own branch, merge `main` in before starting, and send work to `main` by pull
  request.
