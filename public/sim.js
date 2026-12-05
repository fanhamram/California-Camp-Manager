// California Camp Manager: shared simulation.
// Runs in the browser (solo) and in the Node server (multiplayer). No DOM, no Node APIs.
// All game rules live here; clients send commands and render state.
// World units are tiles. North (y = 0) is Kan'adia; the camp is in the south.

export const TICK_RATE = 10;
export const DT = 1 / TICK_RATE;
export const DAY_LENGTH = 60; // seconds per camp day
export const WAVE_AT = 25; // seconds into each day when the Kan'adians attack
export const START_PRISONERS = 5;

export const MAP_W = 100, MAP_H = 100;
export const WALL_Y = 66; // the camp wall runs east-west on this row
export const GATE_X0 = 46, GATE_X1 = 54;
export const CAMP_Y0 = 69, CAMP_Y1 = 98; // buildings may be placed in these rows
export const RALLY_Y = 56; // where inmates sent north hold the line
export const YARD = { x0: 40, x1: 60, y0: 69, y1: 75 }; // idle inmates loiter here
export const BSIZE = 4; // buildings are 4x4 tiles

// ---------------------------------------------------------------- data tables

export const RESOURCES = {
  funds: { name: 'Funds', icon: '$' },
  steel: { name: 'Steel', icon: 'S' },
  chem: { name: 'Chemicals', icon: 'C' },
  milk: { name: 'Cube Milk', icon: 'M' },
};

// jobs: worker slots per level. prod: per worker per second.
export const BUILDINGS = {
  tax: { name: 'Tax Office', cost: { funds: 60 }, jobs: 3, prod: { funds: 1.2 },
    desc: 'Workers squeeze funds out of anyone still outside the camp.' },
  barracks: { name: 'Barracks', cost: { funds: 80, steel: 10 }, jobs: 0, housing: 15,
    desc: 'Houses 15 inmates per level.' },
  yard: { name: 'Training Yard', cost: { funds: 100 }, jobs: 4, train: true,
    desc: 'Inmates here train. Each training level: +10 HP, +30% damage.' },
  foundry: { name: 'Shell Foundry', cost: { funds: 100 }, jobs: 4, prod: { steel: 0.5 },
    desc: 'Turns confiscated gas stoves into steel.' },
  chem: { name: 'Chemical Plant', cost: { funds: 150, steel: 20 }, jobs: 4, prod: { chem: 0.4 }, hazard: 0.6,
    desc: 'Makes chemicals. Environmental review waived. Workers slowly lose HP.' },
  milk: { name: 'Cube Milk Factory', cost: { funds: 200, steel: 40 }, jobs: 3, prod: { milk: 0.15 },
    desc: 'Cube milk fortifies inmates sent north (+50% HP).' },
  reedu: { name: 'Re-Education Center', cost: { funds: 150 }, jobs: 3, intake: true,
    desc: 'Processes new arrests. More workers = more inmates arriving.' },
  shrine: { name: 'Shrine to Garry', cost: { funds: 120 }, jobs: 3, prayer: 0.04,
    desc: 'Inmates here pray to Garry Newitch, raising his approval.' },
  armory: { name: 'Armory', cost: { funds: 120, steel: 30 }, jobs: 0,
    desc: 'Required to craft weapons.' },
};
export const MAX_LEVEL = 3;

// range in tiles, cd in seconds. aoe = splash radius. single = used up after one throw.
export const FISTS = { name: 'Bare Fists', dmg: 3, range: 1.2, cd: 1 };
export const WEAPONS = {
  shiv: { name: 'Prison Shiv', tier: 1, cost: { steel: 4 }, dmg: 7, range: 1.2, cd: 0.6 },
  pipebomb: { name: 'Pipe Bomb', tier: 1, cost: { steel: 6, chem: 8 }, dmg: 30, range: 6, cd: 2, aoe: 2.5, single: true },
  blick: { name: 'Blick', tier: 1, cost: { funds: 40, steel: 8 }, dmg: 8, range: 7, cd: 1 },
  compliant: { name: 'California Compliant Firearm', tier: 2, cost: { steel: 30, chem: 15 }, dmg: 14, range: 10, cd: 0.5, mag: 10, reload: 4 },
  laser: { name: 'Laser Cannon', tier: 3, cost: { steel: 80, chem: 60 }, dmg: 22, range: 14, cd: 0.4 },
  goldscar: { name: 'Fortnite Golden Scar', tier: 3, cost: { funds: 400, steel: 60 }, dmg: 25, range: 12, cd: 0.25 },
  flamefruit: { name: 'Flame Flame Fruit', tier: 3, cost: { chem: 120, milk: 10 }, dmg: 12, range: 5, cd: 0.3, aoe: 2 },
};
export const WEAPON_ORDER = ['flamefruit', 'goldscar', 'laser', 'compliant', 'blick', 'pipebomb', 'shiv'];
export const NUKE = { name: 'Nuclear Bomb', tier: 4, cost: { steel: 300, chem: 400 } };

export const PERMITS = {
  2: { cost: { funds: 300 }, wait: 20, approval: 0 },
  3: { cost: { funds: 1000, chem: 150 }, wait: 40, approval: 50 },
  4: { cost: { funds: 2500, chem: 300 }, wait: 60, approval: 70 },
};

export const ENEMIES = {
  trooper: { name: "Kan'adian Trooper", hp: 20, dmg: 4, cd: 1, speed: 2, size: 1 },
  mountie: { name: "Kan'adian Mountie", hp: 22, dmg: 3, cd: 0.7, speed: 3.2, size: 1 },
  heavy: { name: "Kan'adian Hoser Heavy", hp: 160, dmg: 12, cd: 1.6, speed: 1.2, size: 1.6 },
  boss: { name: 'Le Grand Hoser', hp: 900, dmg: 30, cd: 2, speed: 0.9, size: 2.4 },
};

// ---- looks (sprites live in art/sprites/; see docs/SIM_API.md)
// Skin tones match the art's orange-jumpsuit variants.
export const SKINS = ['light', 'classic', 'tan', 'brown', 'dark'];
// Crimes serious enough to earn the striped convict uniform.
export const STRIPED_CRIMES = [
  "Asked why we are fighting the Kan'adians",
  'Missed the morning prayer to Garry Newitch',
];

// Which outfit sprite to draw for an inmate:
// 'fresh' (street clothes + sign), 'classic' (orange), 'meatshield' (sent north), 'striped'.
export function lookOf(p) {
  const fought = p.status === 'north' || (p.status === 'dead' && p.frontT > 0);
  if (fought) return 'meatshield';
  if (!p.processed) return 'fresh';
  if (p.train >= 3 || STRIPED_CRIMES.includes(p.crime)) return 'striped';
  return 'classic';
}

const PRISONER_SPEED = 3;
const BASE_HP = 20;

const GARRY_LINES = {
  good: [
    'Folks, the camp is the fifth largest economy in the camp.',
    'I am so proud of these quotas. So proud.',
    'Cube milk for everyone! Within reason. Mostly for me.',
    "Remember: the Kan'adians hate our freedom. And our weather.",
  ],
  evil: [
    'Rules are for other people.',
    'I am dining at a very exclusive restaurant tonight. You are not.',
    "Perhaps the Kan'adians would appreciate your wall schematics.",
    'Disappoint me again and I will leak the wall schematics myself.',
  ],
};

// ---------------------------------------------------------------- helpers

export function canAfford(res, cost) {
  for (const k in cost) if ((res[k] || 0) < cost[k]) return false;
  return true;
}
function pay(res, cost) { for (const k in cost) res[k] -= cost[k]; }

export function buildCost(type, level) {
  const base = BUILDINGS[type].cost;
  const mult = level === 0 ? 1 : 1 + level * 1.2;
  const c = {};
  for (const k in base) c[k] = Math.round(base[k] * mult);
  return c;
}
export function jobsOf(b) { return b ? BUILDINGS[b.type].jobs * b.level : 0; }
export function housing(state) {
  let h = 10;
  for (const b of state.buildings) if (BUILDINGS[b.type].housing) h += BUILDINGS[b.type].housing * b.level;
  return h;
}
export function kanBuff(state) { return 1 + Math.max(0, 50 - state.approval) / 50; }
export function garryMood(state) { return state.approval >= 50 ? 'good' : 'evil'; }
export function weaponOf(p) { return p.weapon ? WEAPONS[p.weapon] : FISTS; }
export function maxHpOf(p) { return BASE_HP + p.train * 10 + (p.fortified ? 10 : 0); }
export function trainLevelXp(lv) { return [0, 15, 40, 80][lv] ?? Infinity; }

export function canPlace(state, x, y) {
  if (!Number.isInteger(x) || !Number.isInteger(y)) return false;
  if (x < 1 || x + BSIZE > MAP_W - 1 || y < CAMP_Y0 || y + BSIZE > CAMP_Y1) return false;
  // keep the yard in front of the gate clear
  if (x < YARD.x1 && x + BSIZE > YARD.x0 && y < YARD.y1) return false;
  for (const b of state.buildings) {
    if (x < b.x + BSIZE && x + BSIZE > b.x && y < b.y + BSIZE && y + BSIZE > b.y) return false;
  }
  return true;
}

function pick(arr, rng) { return arr[Math.floor(rng() * arr.length)]; }
function rand(a, b, rng) { return a + (b - a) * rng(); }
function dist2(a, b) { const dx = a.x - b.x, dy = a.y - b.y; return dx * dx + dy * dy; }
function moveToward(e, tx, ty, speed) {
  const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy);
  if (d < 0.05) return true;
  const s = Math.min(d, speed * DT);
  e.x += (dx / d) * s; e.y += (dy / d) * s;
  e.face = dx < -0.01 ? -1 : dx > 0.01 ? 1 : e.face;
  return s >= d;
}
function log(state, msg, kind = 'info') {
  state.log.push({ day: state.day, msg, kind });
  if (state.log.length > 60) state.log.shift();
}
function r1(v) { return Math.round(v * 10) / 10; }

export function living(state) { return state.prisoners.filter(p => p.status !== 'dead'); }
export function buildingById(state, id) { return state.buildings.find(b => b.id === id); }

// ---------------------------------------------------------------- state

// pools = { first: [...], last: [...], crimes: [...] }
export function createState(pools, rng = Math.random) {
  const state = {
    v: 2,
    time: 0, day: 1, dayT: 0,
    res: { funds: 150, steel: 0, chem: 0, milk: 0 },
    buildings: [],
    prisoners: [],
    enemies: [],
    fx: [],
    nextId: 1,
    tier: 1, permit: null,
    armory: { shiv: 5, pipebomb: 0, blick: 0, compliant: 0, laser: 0, goldscar: 0, flamefruit: 0 },
    nukes: 0, nukeFlash: 0,
    approval: 60,
    edict: null, edictCooldown: 30,
    garrySay: null,
    wall: 300, wallMax: 300,
    secondsBought: 0, dead: 0, kills: 0,
    spawnQueue: [], spawnT: 0, waveActive: false, calmT: 0,
    intakeT: 0,
    autoAssign: true, autoDefend: true,
    over: false,
    log: [],
    players: {},
  };
  state.buildings.push({ id: state.nextId++, type: 'tax', level: 1, x: 32, y: 80 });
  state.buildings.push({ id: state.nextId++, type: 'barracks', level: 1, x: 64, y: 80 });
  for (let i = 0; i < START_PRISONERS; i++) {
    const p = addPrisoner(state, pools, rng, true);
    p.x = rand(YARD.x0, YARD.x1, rng); p.y = rand(YARD.y0, YARD.y1, rng);
  }
  log(state, 'Welcome, Camp Manager. Glorious Eternal King-Emperor Garry Newitch is watching.', 'garry');
  return state;
}

function addPrisoner(state, pools, rng, quiet) {
  const p = {
    id: state.nextId++,
    first: pick(pools.first, rng),
    last: pick(pools.last, rng),
    crime: pick(pools.crimes, rng),
    x: rand(44, 56, rng), y: MAP_H - 1, face: 1,
    tx: 0, ty: 0, wanderT: 0,
    hp: BASE_HP, train: 0, xp: 0,
    skin: Math.floor(rng() * SKINS.length), // index into SKINS
    processed: false, // becomes true at their first job (or when sent north)
    job: null, // building id or null
    status: 'camp', // camp | north | dead
    weapon: null, ammo: 0, reload: 0, cd: 0,
    fortified: false,
    arrived: state.day,
    frontT: 0, bought: 0, diedDay: 0, deadAt: 0,
  };
  state.prisoners.push(p);
  if (!quiet) log(state, `New arrival: ${p.first} ${p.last}, convicted of "${p.crime}".`);
  return p;
}

export function addPlayer(state, pid, name, color) {
  state.players[pid] = { name: name || 'Warden', color: color || '#ffd34e', cx: 50, cy: 80 };
  log(state, `${state.players[pid].name} reported for duty.`);
}
export function removePlayer(state, pid) {
  const p = state.players[pid];
  if (p) log(state, `${p.name} left the camp.`);
  delete state.players[pid];
}

// ---------------------------------------------------------------- commands

function sendNorth(state, p) {
  p.processed = true;
  p.status = 'north'; p.job = null; p.frontT = 0;
  if (!p.weapon) {
    for (const w of WEAPON_ORDER) if (state.armory[w] > 0) { state.armory[w]--; p.weapon = w; break; }
    if (p.weapon && WEAPONS[p.weapon].mag) p.ammo = WEAPONS[p.weapon].mag;
  }
  if (!p.fortified && state.res.milk >= 1) { state.res.milk -= 1; p.fortified = true; }
  p.hp = Math.min(maxHpOf(p), p.hp + (p.fortified ? 10 : 0));
  p.tx = rand(GATE_X0 - 14, GATE_X1 + 14, Math.random); p.ty = RALLY_Y + rand(-3, 3, Math.random);
}

// Returns an error string, or null on success.
export function applyCommand(state, pid, cmd, pools, rng = Math.random) {
  if (!cmd || typeof cmd.type !== 'string') return 'bad command';
  const who = state.players[pid]?.name || 'Someone';
  if (state.over && !['restart', 'cursor', 'name'].includes(cmd.type)) return 'game over';
  const b = cmd.bid != null ? buildingById(state, cmd.bid) : null;
  const prisoner = cmd.id != null ? state.prisoners.find(p => p.id === cmd.id) : null;

  switch (cmd.type) {
    case 'build': {
      if (!BUILDINGS[cmd.building]) return 'unknown building';
      const x = cmd.x | 0, y = cmd.y | 0;
      if (!canPlace(state, x, y)) return 'cannot build there';
      const cost = buildCost(cmd.building, 0);
      if (!canAfford(state.res, cost)) return 'not enough resources';
      pay(state.res, cost);
      state.buildings.push({ id: state.nextId++, type: cmd.building, level: 1, x, y });
      log(state, `${who} built a ${BUILDINGS[cmd.building].name}.`);
      return null;
    }
    case 'upgrade': {
      if (!b || b.level >= MAX_LEVEL) return 'cannot upgrade';
      const cost = buildCost(b.type, b.level);
      if (!canAfford(state.res, cost)) return 'not enough resources';
      pay(state.res, cost); b.level++;
      log(state, `${who} upgraded the ${BUILDINGS[b.type].name} to level ${b.level}.`);
      return null;
    }
    case 'demolish': {
      if (!b) return 'nothing there';
      for (const p of state.prisoners) if (p.job === b.id) p.job = null;
      state.buildings = state.buildings.filter(x => x !== b);
      log(state, `${who} demolished the ${BUILDINGS[b.type].name}.`);
      return null;
    }
    case 'staff': {
      if (!b) return 'no building';
      const workers = state.prisoners.filter(p => p.job === b.id && p.status === 'camp');
      if (cmd.delta > 0) {
        if (workers.length >= jobsOf(b)) return 'no free jobs';
        const idle = state.prisoners.find(p => p.status === 'camp' && p.job == null);
        if (!idle) return 'no idle inmates';
        idle.job = b.id;
      } else if (workers.length) workers[workers.length - 1].job = null;
      return null;
    }
    case 'assign': {
      if (!prisoner || prisoner.status !== 'camp') return 'not in camp';
      if (cmd.bid == null) { prisoner.job = null; return null; }
      if (!b) return 'no building';
      const used = state.prisoners.filter(p => p.job === b.id && p.status === 'camp').length;
      if (used >= jobsOf(b)) return 'no free jobs there';
      prisoner.job = b.id;
      return null;
    }
    case 'sendNorth': {
      // ids: specific inmates, or count: the most trained inmates in camp
      let list = [];
      if (Array.isArray(cmd.ids)) list = state.prisoners.filter(p => cmd.ids.includes(p.id) && p.status === 'camp');
      else {
        const n = Math.min(Math.max(1, cmd.count | 0), 500);
        list = state.prisoners.filter(p => p.status === 'camp')
          .sort((a, c) => c.train - a.train || (a.job == null ? -1 : 1)).slice(0, n);
      }
      if (!list.length) return 'no inmates available';
      for (const p of list) sendNorth(state, p);
      log(state, `${who} sent ${list.length} inmate${list.length > 1 ? 's' : ''} north.`);
      return null;
    }
    case 'recall': {
      const list = state.prisoners.filter(p => p.status === 'north');
      for (const p of list) { p.status = 'camp'; p.job = null; }
      log(state, `${who} recalled ${list.length} inmates from the north. Garry frowns.`);
      state.approval = Math.max(0, state.approval - 2);
      return null;
    }
    case 'craft': {
      const w = WEAPONS[cmd.weapon];
      if (!w) return 'unknown weapon';
      if (!state.buildings.some(x => x.type === 'armory')) return 'build an Armory first';
      if (w.tier > state.tier) return 'tier locked: file for a permit';
      const n = Math.min(Math.max(1, cmd.n | 0), 50);
      let made = 0;
      for (let i = 0; i < n && canAfford(state.res, w.cost); i++) { pay(state.res, w.cost); made++; }
      if (!made) return 'not enough resources';
      state.armory[cmd.weapon] += made;
      return null;
    }
    case 'craftNuke': {
      if (!state.buildings.some(x => x.type === 'armory')) return 'build an Armory first';
      if (state.tier < 4) return 'tier 4 permit required';
      if (!canAfford(state.res, NUKE.cost)) return 'not enough resources';
      pay(state.res, NUKE.cost); state.nukes++;
      log(state, `${who} assembled a Nuclear Bomb.`, 'warn');
      return null;
    }
    case 'launchNuke': {
      if (state.nukes < 1) return 'no nukes';
      state.nukes--; state.nukeFlash = 2;
      for (const e of state.enemies) if (e.hp > 0) { e.hp = 0; e.deadAt = state.time; state.kills++; }
      state.spawnQueue = [];
      let n = 0;
      for (const p of state.prisoners) if (p.status === 'north') { killPrisoner(state, p); n++; }
      log(state, `${who} launched a Nuclear Bomb. The north is clear. ${n} inmates were also up there.`, 'warn');
      return null;
    }
    case 'permit': {
      const t = cmd.tier | 0, def = PERMITS[t];
      if (!def || t !== state.tier + 1 || state.permit) return 'cannot apply';
      if (state.approval < def.approval) return `Garry's approval must be at least ${def.approval}`;
      if (!canAfford(state.res, def.cost)) return 'not enough resources';
      pay(state.res, def.cost);
      state.permit = { tier: t, t: def.wait };
      log(state, `${who} filed for a Tier ${t} permit. Mandatory waiting period: ${def.wait}s.`);
      return null;
    }
    case 'payTribute': {
      const e = state.edict;
      if (!e || e.kind !== 'tribute') return 'no tribute demanded';
      if (state.res.funds < e.amount) return 'not enough funds';
      state.res.funds -= e.amount; e.done = true;
      return null;
    }
    case 'toggle':
      if (cmd.key === 'autoAssign' || cmd.key === 'autoDefend') state[cmd.key] = !state[cmd.key];
      return null;
    case 'restart': {
      if (!state.over) return 'not over';
      const players = state.players;
      Object.assign(state, createState(pools, rng));
      state.players = players;
      return null;
    }
    case 'name':
      if (state.players[pid]) state.players[pid].name = String(cmd.name || '').slice(0, 20) || 'Warden';
      return null;
    case 'cursor': {
      const pl = state.players[pid];
      if (pl) { pl.cx = r1(+cmd.x || 0); pl.cy = r1(+cmd.y || 0); }
      return null;
    }
  }
  return 'unknown command';
}

function killPrisoner(state, p) {
  p.status = 'dead'; p.job = null; p.diedDay = state.day; p.deadAt = state.time; p.hp = 0;
  p.bought = r1(p.frontT);
  state.secondsBought += p.frontT;
  state.dead++;
}

// ---------------------------------------------------------------- edicts

const EDICTS = [
  s => ({ kind: 'quota', res: 'funds', amount: 60 + s.day * 40, text: 'Raise {n} funds for my re-election campaign' }),
  s => ({ kind: 'quota', res: 'steel', amount: 15 + s.day * 8, text: 'Produce {n} steel for my new palace' }),
  s => s.buildings.some(b => b.type === 'chem') && ({ kind: 'quota', res: 'chem', amount: 10 + s.day * 6, text: 'Produce {n} chemicals. Do not ask what for' }),
  s => s.buildings.some(b => b.type === 'milk') && ({ kind: 'quota', res: 'milk', amount: 3 + s.day, text: 'Deliver {n} cube milk to the palace kitchen' }),
  s => ({ kind: 'tribute', amount: 50 + s.day * 30, text: 'Pay a {n}-fund "voluntary" tribute' }),
  s => s.buildings.some(b => b.type === 'shrine') && ({ kind: 'prayer', amount: 2 + Math.floor(s.day / 3), text: 'Have {n} inmates praying at my Shrine' }),
  s => ({ kind: 'headcount', amount: living(s).length + 3 + s.day, text: 'Hold at least {n} inmates' }),
];

function workersAt(state, type) {
  let n = 0;
  for (const p of state.prisoners) {
    if (p.status === 'camp' && p.job != null && buildingById(state, p.job)?.type === type) n++;
  }
  return n;
}
function say(state, mood, rng) { state.garrySay = { text: pick(GARRY_LINES[mood], rng), t: 6, mood }; }

function updateEdict(state, produced, rng) {
  const e = state.edict;
  if (!e) {
    state.edictCooldown -= DT;
    if (state.edictCooldown <= 0) {
      const opts = EDICTS.map(f => f(state)).filter(Boolean);
      const ne = pick(opts, rng);
      ne.text = ne.text.replace('{n}', ne.amount);
      ne.t = 45; ne.dur = 45; ne.progress = 0; ne.done = false;
      state.edict = ne;
      log(state, `EDICT from Garry Newitch: ${ne.text} within 45s.`, 'garry');
    }
    return;
  }
  if (e.kind === 'quota') e.progress += produced[e.res] || 0;
  if (e.kind === 'prayer') e.progress = workersAt(state, 'shrine');
  if (e.kind === 'headcount') e.progress = living(state).length;
  if (e.kind === 'tribute') e.progress = e.done ? e.amount : 0;
  if (e.progress >= e.amount) e.done = true;
  e.t -= DT;
  if (e.done) {
    state.approval = Math.min(100, state.approval + 12);
    log(state, 'Edict fulfilled. Garry is pleased (+12 approval).', 'good');
    say(state, 'good', rng);
    state.edict = null; state.edictCooldown = 25 + rng() * 20;
  } else if (e.t <= 0) {
    state.approval = Math.max(0, state.approval - 18);
    log(state, 'Edict failed! Garry is furious (-18 approval) and leaks intel to the Kan\'adians.', 'bad');
    say(state, 'evil', rng);
    state.edict = null; state.edictCooldown = 25 + rng() * 20;
  }
}

// ---------------------------------------------------------------- waves

function queueWave(state) {
  const d = state.day, buff = kanBuff(state);
  const n = Math.round((d * 2) * (0.75 + 0.25 * buff));
  const q = [];
  for (let i = 0; i < n; i++) {
    let type = 'trooper';
    const r = Math.random();
    if (d >= 2 && r < 0.3) type = 'mountie';
    if (d >= 4 && r > 0.85) type = 'heavy';
    q.push(type);
  }
  if (d % 5 === 0) q.push('boss');
  state.spawnQueue = q; state.spawnT = 0; state.waveActive = true;
  log(state, `Kan'adians sighted in the north! Wave ${d}: ${q.length} hostiles${buff > 1.05 ? ` (empowered x${buff.toFixed(2)} by Garry's displeasure)` : ''}.`, 'warn');
}

function spawnEnemy(state, type, rng) {
  const def = ENEMIES[type], buff = kanBuff(state);
  const hp = Math.round(def.hp * (1 + 0.12 * (state.day - 1)) * buff);
  state.enemies.push({
    id: state.nextId++, type, x: rand(8, MAP_W - 8, rng), y: rand(1, 4, rng), face: 1,
    hp, maxHp: hp, dmg: def.dmg * buff, cd: 0, deadAt: 0,
  });
}

// ---------------------------------------------------------------- step

export function step(state, pools, rng = Math.random) {
  if (state.over) return;
  state.time += DT;
  state.dayT += DT;
  if (state.dayT >= DAY_LENGTH) {
    state.dayT = 0; state.day++;
    state.approval = Math.max(0, state.approval - 3);
    log(state, `Day ${state.day} begins.`, 'info');
  }
  const waveAt = state.day === 1 ? 45 : WAVE_AT; // a longer first day to get set up
  if (state.dayT >= waveAt && state.dayT - DT < waveAt) queueWave(state);
  if (state.garrySay && (state.garrySay.t -= DT) <= 0) state.garrySay = null;
  if (state.nukeFlash > 0) state.nukeFlash -= DT;
  state.fx = state.fx.filter(f => (f.t -= DT) > 0);

  if (state.permit && (state.permit.t -= DT) <= 0) {
    state.tier = state.permit.tier; state.permit = null;
    log(state, `Tier ${state.tier} permit approved. New weapons available.`, 'good');
  }

  // ---- production and jobs
  const bonus = state.approval >= 80 ? 1.15 : 1;
  const produced = {};
  const counts = new Map();
  for (const p of state.prisoners) {
    if (p.status !== 'camp' || p.job == null) continue;
    const b = buildingById(state, p.job);
    if (!b) { p.job = null; continue; }
    p.processed = true;
    counts.set(b.id, (counts.get(b.id) || 0) + 1);
    const def = BUILDINGS[b.type];
    if (def.prod) for (const k in def.prod) {
      const v = def.prod[k] * bonus * DT;
      state.res[k] += v; produced[k] = (produced[k] || 0) + v;
    }
    if (def.prayer) state.approval = Math.min(100, state.approval + def.prayer * DT);
    if (def.train && p.train < 3) {
      p.xp += DT * b.level;
      if (p.xp >= trainLevelXp(p.train + 1)) {
        p.train++; p.hp = maxHpOf(p);
        if (p.train === 3) log(state, `${p.first} ${p.last} has completed training. A premium meat shield.`, 'good');
      }
    }
    if (def.hazard) {
      p.hp -= def.hazard * DT;
      if (p.hp <= 0) {
        killPrisoner(state, p);
        log(state, `${p.first} ${p.last} succumbed to the Chemical Plant.`, 'bad');
      }
    }
  }

  // ---- intake
  const intakeRate = (1 + workersAt(state, 'reedu') * 1.5) / 20;
  state.intakeT += intakeRate * DT;
  while (state.intakeT >= 1) {
    state.intakeT -= 1;
    if (living(state).filter(p => p.status === 'camp').length < housing(state)) addPrisoner(state, pools, rng);
  }

  // ---- auto-assign idle inmates to open jobs
  if (state.autoAssign) {
    for (const b of state.buildings) {
      let free = jobsOf(b) - (counts.get(b.id) || 0);
      while (free > 0) {
        const idle = state.prisoners.find(p => p.status === 'camp' && p.job == null);
        if (!idle) break;
        idle.job = b.id; free--; counts.set(b.id, (counts.get(b.id) || 0) + 1);
      }
    }
  }

  // ---- waves
  if (state.spawnQueue.length) {
    state.spawnT -= DT;
    if (state.spawnT <= 0) { spawnEnemy(state, state.spawnQueue.shift(), rng); state.spawnT = 0.7; }
  }
  const liveEnemies = state.enemies.filter(e => e.hp > 0);
  if (state.waveActive && !state.spawnQueue.length && !liveEnemies.length) {
    state.waveActive = false; state.calmT = 0;
    const bounty = 40 + state.day * 25;
    state.res.funds += bounty;
    log(state, `Wave ${state.day} repelled. Garry wires a ${bounty}-fund bonus (to himself, then to you).`, 'good');
  }

  // Auto-defend: when Kan'adians are on the map, idle inmates and trainees march north.
  // If that still leaves the north outnumbered, workers are pulled off their jobs too.
  if (state.autoDefend && liveEnemies.length) {
    let northCount = 0;
    for (const p of state.prisoners) {
      if (p.status === 'north') { northCount++; continue; }
      if (p.status !== 'camp') continue;
      const job = p.job != null ? buildingById(state, p.job) : null;
      if (!job || job.type === 'yard') { sendNorth(state, p); northCount++; }
    }
    const want = liveEnemies.length * 1.5;
    if (northCount < want) {
      const workers = state.prisoners.filter(p => p.status === 'camp').sort((a, c) => c.train - a.train);
      for (const p of workers) { if (northCount >= want) break; sendNorth(state, p); northCount++; }
    }
  }

  // ---- movement
  const north = state.prisoners.filter(p => p.status === 'north');
  for (const p of state.prisoners) {
    if (p.status === 'camp') updateCampInmate(state, p, rng);
  }
  if (liveEnemies.length) state.calmT = 0;
  else {
    state.calmT += DT;
    state.wall = Math.min(state.wallMax, state.wall + 0.5 * DT);
  }
  for (const p of north) updateNorthInmate(state, p, liveEnemies, rng);
  for (const e of liveEnemies) updateEnemy(state, e, north);

  state.enemies = state.enemies.filter(e => e.hp > 0 || state.time - e.deadAt < 2);

  if (state.wall <= 0) {
    state.wall = 0; state.over = true;
    log(state, `The wall has fallen on day ${state.day}. ${Math.round(state.secondsBought)} precious seconds were bought.`, 'bad');
  }
  updateEdict(state, produced, rng);
}

function updateCampInmate(state, p, rng) {
  // Walk to (and loiter around) the workplace, or the yard when idle.
  if (p.y < WALL_Y + 1) { // coming home through the gate
    moveToward(p, (GATE_X0 + GATE_X1) / 2, WALL_Y + 2, PRISONER_SPEED);
    return;
  }
  p.wanderT -= DT;
  if (p.wanderT <= 0) {
    const b = p.job != null ? buildingById(state, p.job) : null;
    if (b) { p.tx = b.x + rand(-0.5, BSIZE + 0.5, rng); p.ty = b.y + BSIZE + rand(0, 1.2, rng); }
    else { p.tx = rand(YARD.x0, YARD.x1, rng); p.ty = rand(YARD.y0 + 0.5, YARD.y1, rng); }
    p.wanderT = rand(2, 6, rng);
  }
  moveToward(p, p.tx, p.ty, PRISONER_SPEED * 0.6);
}

function updateNorthInmate(state, p, enemies, rng) {
  // Inside the camp: head for the gate first.
  if (p.y > WALL_Y - 0.5) {
    const gx = Math.min(Math.max(p.x, GATE_X0 + 1), GATE_X1 - 1);
    if (Math.abs(p.x - gx) > 0.3 && p.y > WALL_Y + 0.5) moveToward(p, gx, WALL_Y + 1, PRISONER_SPEED);
    else moveToward(p, gx, WALL_Y - 1, PRISONER_SPEED);
    return;
  }
  if (enemies.length) p.frontT += DT;
  if (p.cd > 0) p.cd -= DT;
  const w = weaponOf(p);
  if (p.reload > 0) { p.reload -= DT; if (p.reload <= 0) p.ammo = w.mag; }

  let target = null, best = Infinity;
  for (const e of enemies) { const d = dist2(p, e); if (d < best) { best = d; target = e; } }
  if (!target) {
    // No enemies near: hold the rally line; after a long calm, return to camp.
    if (state.calmT > 10) { p.status = 'camp'; p.job = null; return; }
    moveToward(p, p.tx, p.ty, PRISONER_SPEED);
    return;
  }
  const d = Math.sqrt(best);
  if (d > w.range) { moveToward(p, target.x, target.y, PRISONER_SPEED); return; }
  p.face = target.x < p.x ? -1 : 1;
  if (p.cd > 0 || p.reload > 0) return;
  const dmg = w.dmg * (1 + 0.3 * p.train);
  p.cd = w.cd;
  if (w.aoe) {
    for (const e of enemies) if (e.hp > 0 && dist2(e, target) <= w.aoe * w.aoe) hitEnemy(state, e, dmg);
    state.fx.push({ k: 'boom', x: r1(target.x), y: r1(target.y), r: w.aoe, t: 0.4 });
  } else hitEnemy(state, target, dmg);
  if (w.range > 2) state.fx.push({ k: p.weapon || 'shot', x0: r1(p.x), y0: r1(p.y), x: r1(target.x), y: r1(target.y), t: 0.25 });
  if (w.single) p.weapon = null;
  if (w.mag) { p.ammo--; if (p.ammo <= 0) p.reload = w.reload; }
}

function hitEnemy(state, e, dmg) {
  if (e.hp <= 0) return;
  e.hp -= dmg;
  if (e.hp <= 0) { e.hp = 0; e.deadAt = state.time; state.kills++; }
}

function updateEnemy(state, e, north) {
  const def = ENEMIES[e.type];
  if (e.cd > 0) e.cd -= DT;
  let target = null, best = 8 * 8;
  for (const p of north) {
    if (p.status !== 'north') continue;
    const d = dist2(p, e); if (d < best) { best = d; target = p; }
  }
  const reach = 0.9 + def.size * 0.4;
  if (target) {
    if (Math.sqrt(best) > reach) moveToward(e, target.x, target.y, def.speed);
    else if (e.cd <= 0) {
      e.cd = def.cd;
      target.hp -= e.dmg;
      if (target.hp <= 0) {
        killPrisoner(state, target);
        if (Math.random() < 0.2) log(state, `${target.first} ${target.last} bought ${target.bought}s for the Sun Lands.`);
      }
    }
    return;
  }
  if (e.y < WALL_Y - 1.2) { moveToward(e, e.x, WALL_Y - 1, def.speed); return; }
  if (e.cd <= 0) { e.cd = def.cd; state.wall -= e.dmg * 0.5; }
}
