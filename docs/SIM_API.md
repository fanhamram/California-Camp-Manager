# Simulation API (for renderers and the server)

`public/sim.js` holds **all game rules** for camp management. It's a plain ES module with no DOM
and no Node APIs, so the same file runs in the browser (solo) and on a Node server
(multiplayer). Graphics and UI only **read state** and **send commands**. They never change state
directly.

Status: rough prototype. Numbers are placeholders for balancing. See `GAME_DESIGN.md`.

## Loop

```js
import * as Sim from './sim.js';

const pools = { first, last, crimes };  // from data/prisoner-names.json + data/prisoner-crimes.json
const state = Sim.createState(pools);
Sim.addPlayer(state, 'p1', 'Warden Name');

setInterval(() => Sim.step(state, pools), 1000 / Sim.TICK_RATE); // 10 ticks/s
const err = Sim.applyCommand(state, 'p1', { type: 'sendNorth', count: 3 }, pools); // null = ok, string = why not
```

`crimes` = `[...prisonerCrimes.fromDesignDoc, ...prisonerCrimes.generated]`.

`state` is plain JSON (about 10–20 KB with a few hundred inmates), so a server can broadcast it as-is.

## The map (WorldBox-style, top-down)

Units are **tiles**. The map is `MAP_W × MAP_H` (100 × 100). **North (y = 0) is Kan'adia**, and
the camp is in the south.

| Constant | Meaning |
|---|---|
| `WALL_Y` (66) | Camp wall, running east–west. The gate spans `GATE_X0`..`GATE_X1` (46–54). |
| `CAMP_Y0`..`CAMP_Y1` | Rows where buildings may be placed. |
| `YARD` | The rectangle behind the gate where idle inmates loiter. Kept clear of buildings. |
| `RALLY_Y` (56) | Where inmates sent north hold the line. |
| `BSIZE` (4) | Every building is 4×4 tiles. `b.x, b.y` is its top-left tile. |

Kan'adians spawn along the north edge (y ≈ 1–4) and march south to the wall.

## State fields a renderer needs

| Field | Notes |
|---|---|
| `day`, `dayT`, `DAY_LENGTH` | Day clock. A wave arrives at `WAVE_AT` s (45 s on day 1). |
| `res` | `{ funds, steel, chem, milk }` (floats; floor for display). |
| `buildings[]` | `{ id, type, level, x, y }`. `BUILDINGS[type]` has the name, desc and jobs. `jobsOf(b)` gives the worker slots. |
| `prisoners[]` | `{ id, first, last, crime, x, y, face, hp, train(0–3), xp, skin, processed, job(building id or null), status, weapon, fortified, frontT, bought, deadAt }`. See "Inmate looks" below. |
| `prisoners[].status` | `camp`, `north` (sent to fight) or `dead` (kept for the memorial; `bought` = seconds bought). |
| `enemies[]` | `{ id, type, x, y, face, hp, maxHp, deadAt }`. `hp <= 0` = dying (kept 2 s for the death animation). `ENEMIES[type].size` = sprite scale. |
| `fx[]` | Short-lived effects: `{k:'boom', x, y, r}` or a shot `{k: weaponKey, x0, y0, x, y}`. `t` = seconds left. |
| `wall`, `wallMax` | Wall HP. When it reaches 0, `over = true`. |
| `approval` | Garry's approval, 0–100. `garryMood(state)` gives `'good'` or `'evil'` (which portrait to show). `kanBuff(state)` gives the enemy strength multiplier. |
| `edict` | `null` or `{ text, kind, amount, progress, t, dur }`. `kind: 'tribute'` needs a Pay button (`payTribute`). |
| `garrySay` | `null` or `{ text, mood, t }` for a speech bubble. |
| `armory`, `nukes`, `tier`, `permit` | Weapon stock, nukes, unlocked tier, and any pending permit `{ tier, t }`. |
| `secondsBought`, `dead`, `kills` | Score. |
| `log[]` | `{ day, msg, kind }`, where kind is one of `info`, `good`, `bad`, `warn` or `garry`. |
| `players{}` | `{ name, color, cx, cy }`, with each player's cursor in tile coordinates. |
| `nukeFlash` | > 0 while a nuke flash should be shown. |

### Inmate looks (which sprite to draw)

- `lookOf(p)` returns the outfit:

  | Look | When |
  |---|---|
  | `fresh` | Street clothes and protest sign: just arrived, not yet given a job. |
  | `classic` | Orange jumpsuit: working in the camp. |
  | `striped` | Striped convict: fully trained (`train === 3`), or convicted of a crime in `STRIPED_CRIMES`. |
  | `meatshield` | Helmet and shield: sent north, or died up there. |

- `p.skin` is an index into `SKINS` (`light`, `classic`, `tan`, `brown`, `dark`). These match the
  `dissident-a-variant-*` / `dissident-a-classic-inmate` art. It is stored per inmate, so every
  player sees the same person. Outfits without tone variants yet can ignore it.
- Dead inmates keep their last look. Draw them rotated flat and fading, using `deadAt`.

Animation rule (design doc): humans and Kan'adians animate **only by rotating and stretching**.
Positions update at 10 Hz, so interpolate between snapshots.

## Commands (`applyCommand(state, playerId, cmd, pools)`)

| `type` | Fields | Effect |
|---|---|---|
| `build` | `building, x, y` | Place a building (check `canPlace(state,x,y)` and `canAfford(state.res, buildCost(type,0))`). |
| `upgrade` / `demolish` | `bid` | Upgrade (to `MAX_LEVEL` 3) or remove a building. |
| `staff` | `bid, delta: +1/-1` | Add an idle inmate to a building, or remove one. |
| `assign` | `id, bid` (`bid: null` = idle) | Assign a specific inmate. |
| `sendNorth` | `ids: [...]` or `count` | Send inmates north. They auto-equip the best weapon and drink cube milk. `count` picks the most trained first. |
| `recall` | | Bring everyone back from the north (costs a little approval). |
| `craft` | `weapon, n` | Needs an Armory and the right tier. |
| `permit` | `tier` | Unlock the next tier after a waiting period (tiers 3–4 also need approval). |
| `craftNuke` / `launchNuke` | | Tier 4. The nuke clears the north **including your inmates**. |
| `payTribute` | | Satisfy a tribute edict. |
| `toggle` | `key: 'autoAssign' or 'autoDefend'` | Automation switches (both on by default). |
| `restart` | | After game over. |
| `name` / `cursor` | `name` / `x, y` | Player name and cursor (tile coords). |

## Tests

`npm test` runs the headless tests in `tests/sim.test.mjs`. They need no browser.
