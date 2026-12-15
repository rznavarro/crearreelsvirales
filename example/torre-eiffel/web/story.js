// Shot plan "El hombre que vendió la Torre Eiffel" — timed to voice.mp3 (31.79 s, 30 fps).
import { M, lerp, ramp, camFromKeys, idle, blinkAt, q } from './motion.js';

export const FPS = 30, TOTAL = 954, DECK = 0;
const SX = 300, TX = -300; // salon and station sets
export const SHOTS = [
  { id: 'hook', a: 0, b: 116, light: 'day' },        // Este hombre vendió la Torre Eiffel. Y le pagaron.
  { id: 'paris', a: 117, b: 203, light: 'day' },     // París, 1925
  { id: 'officer', a: 204, b: 312, light: 'day' },   // ...funcionario del gobierno
  { id: 'salon', a: 313, b: 426, light: 'indoor' },  // Reunió a varios chatarreros...
  { id: 'pitch', a: 427, b: 546, light: 'indoor' },  // mantener la torre cuesta demasiado. Vamos a desmontarla.
  { id: 'bite', a: 547, b: 615, light: 'indoor' },   // André Poisson mordió el anzuelo.
  { id: 'pay', a: 616, b: 697, light: 'indoor' },    // Pagó... y hasta le dio un soborno.
  { id: 'flee', a: 698, b: 782, light: 'golden' },   // Lustig tomó el dinero y desapareció.
  { id: 'police', a: 783, b: 856, light: 'golden' }, // ¿Y la denuncia? Nunca llegó.
  { id: 'shame', a: 857, b: 953, light: 'golden' },  // Al parecer... vergüenza.
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

export const LIGHTS = {
  day: { az: 62, el: 44, sky: '#c4d6f2', ground: '#9a8a72', hemi: 1.2, sun: '#fff1dc', sunI: 2.3, fog: '#cadcf0', fogNear: 80, fogFar: 700, skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.12, vig: 0.2, shadowExt: 16 },
  indoor: { az: 74, el: 52, sky: '#ffe6cc', ground: '#8a5a4a', hemi: 1.3, sun: '#fff0d8', sunI: 1.9, fog: '#c9566a', fogNear: 60, fogFar: 400, skyTop: '#7a3242', skyHor: '#c9566a', sat: 1.08, vig: 0.28, shadowExt: 9 },
  golden: { az: 40, el: 22, sky: '#b0a0d0', ground: '#7a5444', hemi: 1.1, sun: '#ffb46c', sunI: 2.7, fog: '#f0b88c', fogNear: 70, fogFar: 650, skyTop: '#6f6eb0', skyHor: '#ffc27e', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.12, gain: '#fff2e2', vig: 0.26, shadowExt: 18 },
};
export const lightFor = (S) => ({ waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', ...LIGHTS[S.light] });

// ---------- cameras ----------
const K = (f, pos, look, fov, roll = 0, ease) => ({ f, pos, look, fov, roll, ease });
const CAMS = {
  hook: [K(0, [0.25, 1.38, 3.5], [0, 1.18, 0], 34), K(68, [0.1, 1.38, 3.2], [0, 1.18, 0], 33), K(108, [0, 1.7, 13], [0, 13, -70], 54, 0, 'easeOut'), K(116, [0, 1.7, 13.3], [0, 13.2, -70], 54)],
  paris: [K(117, [3.4, 5.6, 12], [0, 9, -60], 52), K(203, [1.0, 1.9, 6.4], [-0.1, 3.4, -30], 48)],
  officer: [K(204, [0.5, 1.3, 4.4], [0.05, 1.12, 0], 34), K(262, [0.15, 1.32, 3.7], [0.05, 1.18, 0], 33), K(312, [-0.5, 1.35, 3.5], [0, 1.2, 0], 32, -2)],
  salon: [K(313, [SX - 0.6, 2.7, 6.6], [SX, 1.05, -0.8], 46), K(370, [SX, 2.1, 5.6], [SX, 1.15, -0.9], 42), K(426, [SX + 0.5, 1.85, 4.9], [SX + 0.1, 1.2, -0.9], 40)],
  pitch: [K(427, [SX + 0.2, 1.5, 3.3], [SX + 0.55, 1.35, -1.4], 40), K(495, [SX + 0.45, 1.55, 3.0], [SX + 0.55, 1.4, -1.4], 39), K(520, [SX + 0.9, 1.75, 1.2], [SX + 1.0, 1.75, -2.2], 42, 3), K(546, [SX + 0.92, 1.78, 0.9], [SX + 1.0, 1.8, -2.2], 40, 4)],
  bite: [K(547, [SX - 0.75, 1.4, 2.5], [SX - 0.75, 1.3, -1.2], 36), K(615, [SX - 0.78, 1.38, 2.05], [SX - 0.75, 1.28, -1.2], 34, -2)],
  pay: [K(616, [SX, 1.85, 4.7], [SX, 1.05, -0.6], 40), K(650, [SX, 1.8, 4.3], [SX, 1.08, -0.6], 39), K(668, [SX + 0.05, 1.65, 4.0], [SX + 0.03, 1.18, -0.6], 38, 2), K(697, [SX + 0.05, 1.62, 3.85], [SX + 0.03, 1.2, -0.6], 37, 2)],
  flee: [K(698, [TX - 1.6, 1.7, 5.6], [TX - 1.0, 1.2, -1], 44), K(740, [TX + 0.6, 1.6, 5.4], [TX + 1.2, 1.2, -1], 44), K(782, [TX + 1.6, 2.0, 6.6], [TX + 2.6, 1.5, -2], 46)],
  police: [K(783, [0.3, 1.5, 4.8], [0, 1.15, 0], 38), K(820, [0.1, 1.45, 4.3], [-0.05, 1.18, 0], 37), K(856, [-0.35, 1.42, 3.6], [-0.4, 1.22, 0], 34, -2)],
  shame: [K(857, [0, 1.35, 2.9], [0, 1.22, 0], 33), K(900, [0, 1.4, 3.3], [0, 1.25, 0], 34), K(953, [0, 2.1, 15], [0, 12, -70], 54)],
};
const runX = (f) => Math.min(-3.4 + Math.max(0, f - 700) * 0.075, 3.4);
const KICKS = [{ f: 80, a: 0.02 }, { f: 527, a: 0.05 }, { f: 618, a: 0.02 }, { f: 654, a: 0.02 }];
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { kicks: KICKS, creep: 0.0006 });
  if (S.id === 'flee') { // follow the runner, leading him a little
    const x = runX(f), z = lerp(5.2, 6.4, M.smooth(ramp(f, 752, 782)));
    c.pos = [TX + x + 0.55, 1.65, z]; c.look = [TX + x + 0.15, 1.15, -0.6]; c.fov = 42; c.shadowAt = [TX + x, 0, -1];
  }
  c.flash = [117, 313, 698, 783].includes(S.a) && f < S.a + 5 ? (1 - (f - S.a) / 5) * 0.7 : 0;
  if (S.id === 'hook' && f > 80) c.shadowAt = [0, 0, -12];
  if (S.id === 'paris') c.shadowAt = [0, 0, -8];
  if (S.id === 'shame' && f > 900) c.shadowAt = [0, 0, -10];
  return c;
};

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f), d = (p) => dist(C.pos, p);
  switch (S.id) {
    case 'hook': return { focus: d([0, 1.3, 0]), cinf: lerp(11, 0, M.smooth(ramp(f, 72, 100))) };
    case 'officer': return { focus: d([0, 1.3, 0]), cinf: 10 };
    case 'salon': return { focus: d([SX, 1.2, -1.2]), cinf: 4 };
    case 'pitch': return { focus: f < 505 ? d([SX + 0.15, 1.3, -0.9]) : d([SX + 1, 1.8, -2.2]), cinf: 8 };
    case 'bite': return { focus: d([SX - 0.75, 1.3, -1.2]), cinf: 10 };
    case 'pay': return { focus: d([SX, 1.2, -0.7]), cinf: 7 };
    case 'flee': return { focus: d([TX + runX(f), 1.2, 0]), cinf: 4 };
    case 'police': return { focus: d([0, 1.25, 0]), cinf: 9 };
    case 'shame': return { focus: d([0, 1.3, 0]), cinf: lerp(12, 0, M.smooth(ramp(f, 905, 935))) };
  }
  return { focus: 12, cinf: 0 };
};

// ---------- world state ----------
export const worldAt = (f) => ({
  crossed: f >= 524,
  train: f < 698 ? 0 : -1.5 + M.easeIn(ramp(f, 735, 790)) * 16,
});

// ---------- actors ----------
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
/** pose + idle life + blink, rounded so cards redraw only on visible change */
const live = (f, seed, o) => { const i = idle(f, seed); return { seed, blink: blinkAt(f, seed), ...o, bob: q((o.bob || 0) + i.bob, 3), tilt: q((o.tilt || 0) + i.tilt, 1), headTilt: q((o.headTilt || 0) + i.headTilt, 1) }; };

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const tint = S.light === 'golden' ? '#ffe2c8' : '#ffffff';
  const put = (who, seed, o, pos, extra = {}) => out.push(R(T, who, live(f, seed, o), pos, { tint, ...extra }));
  switch (S.id) {
    case 'hook': {
      const paid = f >= 78;
      put('lustig', 5, { expr: paid ? 'grin' : 'smile', L: paid ? 'thumb' : 'hip', R: 'up', holdR: 'money', look: 0.2, headTilt: paid ? 4 : 0 }, [0, 0, 0]);
      break;
    }
    case 'paris': { // Lustig strolls into the street
      const k = M.easeOut(ramp(f, 120, 196)), x = lerp(-3.4, -0.7, k), walking = k < 0.97;
      put('lustig', 5, { expr: 'smile', L: 'hang', R: 'belly', holdR: 'paper', facing: 1, look: 0.4, step: walking ? q(((f - 120) / 18) % 1) : 0 }, [x, 0, -1.2]);
      put('civB', 12, { facing: -1, step: q((f / 22) % 1) }, [2.6 - (f - 117) * 0.008, 0, -6]);
      put('civA', 11, { facing: 1, step: q((f / 24) % 1) }, [-4 + (f - 117) * 0.011, 0, -10]);
      break;
    }
    case 'officer': {
      const show = f >= 250;
      put('lustig', 5, { expr: show ? 'smile' : 'neutral', L: show ? 'thumb' : 'hip', R: 'up', holdR: 'paper', look: 0 }, [0, 0, 0]);
      break;
    }
    case 'salon': {
      const pop = (i) => M.back(ramp(f, 320 + i * 14, 336 + i * 14));
      [['dealerA', 21, -1.15], ['poisson', 7, -0.55], ['dealerB', 23, 0.05]].forEach(([who, seed, x], i) => {
        put(who, seed, { expr: f > 400 ? 'nervous' : 'neutral', L: 'belly', R: 'belly', facing: 1, look: 0.7 }, [SX + x, 0, -1.6], { s: q(0.6 + 0.4 * pop(i), 3), blob: false });
      });
      put('lustigBare', 5, { expr: 'smile', L: 'hip', R: f > 396 ? 'point' : 'thumb', facing: -1, look: -0.6 }, [SX + 0.68, 0, 0.35], { order: 3 });
      break;
    }
    case 'pitch': {
      const talk = Math.floor(f / 5) % 2, crossed = f >= 524, early = f < 480;
      put('lustigBare', 5, { expr: crossed ? 'grin' : talk ? 'neutral' : 'nervous', L: early ? 'cheek' : 'hip', R: early ? 'belly' : 'point', facing: early ? 0 : 1, look: early ? 0 : 0.6 }, [SX + 0.15, 0, -0.9]);
      break;
    }
    case 'bite': {
      const hooked = f >= 590;
      put('poisson', 7, { expr: hooked ? 'grin' : 'shock', L: hooked ? 'thumb' : 'belly', R: 'belly', look: hooked ? 0 : 0.5, ...(hooked ? {} : { blink: 0 }) }, [SX - 0.75, 0, -1.2]);
      break;
    }
    case 'pay': {
      const bribe = f >= 650;
      put('poisson', 7, { expr: bribe ? 'smile' : 'grin', L: 'hang', R: bribe ? 'reach' : 'belly', holdR: bribe ? 'envelope' : null, facing: 1, look: 0.8 }, [SX - 0.6, 0, -1.05]);
      put('lustigBare', 5, { expr: 'grin', L: bribe ? 'reach' : 'hip', R: 'belly', facing: -1, look: -0.8 }, [SX + 0.62, 0, -1.05]);
      break;
    }
    case 'flee': {
      const x = runX(f);
      const hop = q(Math.abs(Math.sin(f * 0.42)) * 0.07, 3);
      put('lustig', 5, { expr: f > 722 && f < 748 ? 'grin' : 'smile', L: 'up', holdL: 'money', R: 'belly', holdR: 'case', facing: 1, look: 0.7, step: q(((f - 698) / 13) % 1), headTilt: 3 }, [TX + x, hop, 0], { roll: -0.09 });
      break;
    }
    case 'police': {
      const turn = f >= 821;
      put('poisson', 7, { expr: turn ? 'nervous' : 'neutral', L: turn ? 'cheek' : 'belly', R: turn ? 'belly' : 'thumb', facing: turn ? -1 : 1, look: turn ? -0.7 : 0.8 }, [-0.42, 0, 0]);
      put('gendarme', 31, { expr: f > 835 ? 'neutral' : 'smile', L: 'hip', R: 'hang', facing: -1, look: -0.7 }, [0.44, 0, -0.2]);
      break;
    }
    case 'shame': {
      const b = q(M.smooth(ramp(f, 866, 912)), 2), hide = f > 884;
      put('poisson', 7, { expr: hide ? 'pained' : 'nervous', L: hide ? 'cheek' : 'belly', R: hide ? 'cheek' : 'belly', blush: b, look: 0, headTilt: hide ? -5 : 0 }, [0, 0, 0]);
      break;
    }
  }
  return out;
};

// ---------- 2D effects ----------
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.id === 'hook' && f >= 78) for (let i = 0; i < 8; i++) { // bills raining once he gets paid
    const t = ((f - 78) * 0.022 + i / 8) % 1, x = -0.75 + (i * 0.37) % 1.5, z = 0.35 - (i % 3) * 0.35;
    out.push(FX('bill', (p) => { p.poly([[190, 430], [410, 430], [410, 560], [190, 560]], '#9ed694', 14); p.dot(300, 495, 34, '#3f7a46'); }, [x, 2.5 - t * 2.6, z], 0.13, { roll: q(Math.sin(t * 9 + i) * 0.9, 1) }));
  }
  if (S.id === 'bite') out.push(FX('hook', (p) => T.fxHook(p), [SX - 0.38, q(lerp(2.6, 0.5, M.back(ramp(f, 556, 588))), 3), -0.8], 0.75, { roll: q(Math.sin(f * 0.14) * 0.09, 2) }));
  if (S.id === 'pay') {
    const k = M.back(ramp(f, 618, 634)), x = lerp(-0.12, 0.12, M.smooth(ramp(f, 634, 648)));
    out.push(FX('case', (p) => T.fxCase(p), [SX + x, 0.42, -0.45], q(0.3 + 0.28 * k, 3)));
    if (f >= 654) out.push(FX('bang', (p) => T.fxMark(p, '$'), [SX + 0.02, 1.55, -0.7], q(0.35 * M.back(ramp(f, 654, 668)) + 0.01, 3)));
  }
  if (S.id === 'flee') for (let i = 0; i < 5; i++) {
    const t = q(((f - 698) / 30 + i / 5) % 1, 2), tx = TX + worldAt(f).train + 3.3;
    out.push(FX('st' + t, (p) => T.fxSteam(p, t), [tx - t * 2.2, 2.3 + t * 1.9, -5.2], 1.6 + t));
  }
  if (S.id === 'police' && f >= 786 && f < 821) out.push(FX('qm', (p) => T.fxMark(p, '?'), [-0.45, 1.28, 0.05], q(0.45 * M.back(ramp(f, 786, 800)) + 0.01, 3)));
  if (S.id === 'shame' && f >= 872 && f < 930) for (const [x, ph] of [[-0.42, 0], [0.42, 12]]) {
    const t = ((f - 872 + ph) % 26) / 26;
    out.push(FX('drip', (p) => T.fxDrip(p), [x, 1.62 - t * 0.35, 0.1], 0.12));
  }
  return out;
};
