/* The lantern scene's set, painted in code on the sprite's own pixel grid.

   Everything here is in ART pixels (one art pixel = ART CSS pixels, the
   mascot sprite's scale), so the set and the figure share one grid.

   A covered stone arcade at night. The figure stands in front of a pier with
   a lantern on a bracket by its head. Rain falls only in the arch openings,
   beyond a low balustrade, and the paving below is wet. A bench to the right
   holds a mug. The lantern is the only warm light: a stepped, dithered pool
   that relights the stone around it (composeLit).

   Pure and deterministic: the same size always paints the same picture, so
   a resize never reshuffles the stones. */

export const ART = 2;

// The mascot frame: where its feet and body centre are (padded master,
// tools/facet). Feet rest on the last opaque row; the body's centre column
// sits on the pier's centre.
const FEET_ROW = 114;
const BODY_CX = 45;

const PIER_HALF = 38;
const BAY = 152; // pier centre to pier centre
const ARCH_R = 38; // (BAY - 2 * PIER_HALF) / 2

export interface Layout {
   w: number;
   h: number;
   floor: number; // first row of paving
   cx: number; // the figure's pier centre
   figure: { x: number; y: number };
   lantern: { x: number; y: number }; // centre of the glass
   bench: { x0: number; x1: number; seat: number };
   mug: { x: number; y: number }; // top-left of the mug body
}

export const layoutFor = (w: number, h: number): Layout => {
   const floor = h - Math.max(18, Math.round(h * 0.17));
   const cx = Math.round(w / 2);
   // The figure stands on the left of its pier, so the lit wall shows beside it.
   const figure = { x: cx - 12 - BODY_CX, y: floor - FEET_ROW };
   const bench = { x0: cx + 50, x1: cx + 92, seat: floor - 10 };
   return {
      w,
      h,
      floor,
      cx,
      figure,
      lantern: { x: cx + 24, y: figure.y + 22 },
      bench,
      mug: { x: bench.x1 - 14, y: bench.seat - 6 },
   };
};

/* ---- colours (unlit night) ---- */
const C = {
   sky: ["#0a0f1a", "#0d1424", "#101a2e"],
   balustrade: "#141c2c",
   railTop: "#1b2538",
   stone: ["#1a2233", "#192132", "#1c2537"],
   joint: "#131a27",
   ring: "#202b3e",
   reveal: "#121a28",
   slab: ["#18202e", "#1a2332"],
   slabJoint: "#0f141e",
   slabEdge: "#212b3d",
   wetSky: "#1a2740",
   wood: "#3a2e24",
   woodShade: "#2a2119",
   woodLeg: "#241c16",
   mug: "#c9b8b0",
   mugShade: "#8f8079",
   coffee: "#3a2618",
   bracket: "#2a2b31",
   lanternFrame: "#3a2e20",
   lanternCap: "#2a2118",
   glass: "#f0a43a",
   core: "#ffd98a",
   glassOff: "#4a3418",
} as const;

const hex = (h: string): [number, number, number] => [
   parseInt(h.slice(1, 3), 16),
   parseInt(h.slice(3, 5), 16),
   parseInt(h.slice(5, 7), 16),
];

/** Small, stable hash noise in [0, 1). */
export const noise = (x: number, y: number, s = 0) => {
   const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
   return n - Math.floor(n);
};

const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** 4x4 ordered-dither threshold in [0, 1). */
export const bayer = (x: number, y: number) =>
   (B4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;

export interface SceneSet {
   layout: Layout;
   /** RGBA, unlit. */
   base: Uint8ClampedArray;
   /** 1 where lantern light falls (stone, floor, bench), 0 for sky and rain space. */
   lightable: Uint8Array;
   /** 1 inside the arch openings, where rain falls. */
   opening: Uint8Array;
}

export const paintSet = (w: number, h: number): SceneSet => {
   const layout = layoutFor(w, h);
   const { floor, cx } = layout;
   const base = new Uint8ClampedArray(w * h * 4);
   const lightable = new Uint8Array(w * h);
   const opening = new Uint8Array(w * h);
   const put = (x: number, y: number, c: string, lit = 1) => {
      if (x < 0 || y < 0 || x >= w || y >= h) return;
      const [r, g, b] = hex(c);
      const i = (y * w + x) * 4;
      base[i] = r;
      base[i + 1] = g;
      base[i + 2] = b;
      base[i + 3] = 255;
      lightable[y * w + x] = lit;
   };

   // Arch geometry: is (x, y) inside an opening? Piers sit at cx + k * BAY.
   const spring = floor - Math.max(44, Math.round((floor - 8) * 0.55));
   const inOpening = (x: number, y: number) => {
      if (y >= floor) return false;
      const rel = (((x - cx) % BAY) + BAY) % BAY; // 0 = pier centre
      if (rel <= PIER_HALF || rel >= BAY - PIER_HALF) return false;
      const ox = rel - BAY / 2; // from the opening's centre
      if (y >= spring) return true;
      const dy = spring - y;
      return ox * ox + dy * dy <= ARCH_R * ARCH_R;
   };
   const nearArch = (x: number, y: number, d: number) =>
      !inOpening(x, y) &&
      (inOpening(x - d, y) || inOpening(x + d, y) || inOpening(x, y - d) || inOpening(x, y + d));

   for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
         if (y >= floor) {
            // Paving: slabs 10 x 4, staggered, with a lit front edge per row.
            const row = Math.floor((y - floor) / 4);
            const off = (row % 2) * 5;
            const jx = (x + off) % 10 === 0;
            const jy = (y - floor) % 4 === 0;
            let c: string = C.slab[(Math.floor((x + off) / 10) + row) % 2];
            if (jy) c = C.slabEdge;
            if (jx) c = C.slabJoint;
            if (y === floor) c = C.slabEdge;
            // wet: the openings' night colour is reflected straight below them
            const above = inOpening(x, floor - 4);
            if (above && !jx && noise(x, y, 3) < 0.16 + 0.1 * (1 - (y - floor) / (h - floor)))
               c = C.wetSky;
            put(x, y, c);
         } else if (inOpening(x, y)) {
            // Outside: night sky bands, dithered, and a low balustrade.
            const t = y / floor;
            const band = t + (bayer(x, y) - 0.5) * 0.12;
            let c: string = band < 0.4 ? C.sky[0] : band < 0.7 ? C.sky[1] : C.sky[2];
            const balTop = floor - 18;
            if (y >= balTop && y < floor - 6) {
               const post = ((x % 7) + 7) % 7 < 2;
               if (y < balTop + 2) c = C.railTop;
               else if (post || y >= floor - 8) c = C.balustrade;
            }
            put(x, y, c, y >= balTop ? 1 : 0);
            opening[y * w + x] = y < floor - 6 ? 1 : 0;
         } else {
            // Wall: ashlar courses 8 rows high, stones 16 wide, staggered, quiet tonal noise.
            const course = Math.floor(y / 8);
            const off = (course % 2) * 8;
            const jy = y % 8 === 7;
            const jx = (x + off) % 16 === 15;
            const stoneId = Math.floor((x + off) / 16) * 31 + course * 17;
            let c: string = C.stone[Math.floor(noise(stoneId, 0, 1) * 3)];
            if (jy || jx) c = C.joint;
            // Arch rings: a band of lighter voussoirs around each opening.
            if (nearArch(x, y, 3) && !(jy && jx)) c = noise(x >> 2, y >> 2, 2) < 0.5 ? C.ring : C.stone[2];
            if (nearArch(x, y, 1)) c = C.reveal;
            put(x, y, c);
         }
      }
   }

   // Bench (in front of the right opening) and the mug.
   const { bench, mug } = layout;
   for (let x = bench.x0; x <= bench.x1; x++) {
      put(x, bench.seat, C.wood);
      put(x, bench.seat + 1, C.wood);
      put(x, bench.seat + 2, C.woodShade);
   }
   for (const lx of [bench.x0 + 3, bench.x1 - 3]) {
      for (let y = bench.seat + 3; y < floor; y++) {
         put(lx, y, C.woodLeg);
         put(lx + 1, y, C.woodLeg);
      }
   }
   for (let y = 0; y < 6; y++) {
      for (let x = 0; x < 5; x++) put(mug.x + x, mug.y + y, x === 4 ? C.mugShade : C.mug);
   }
   put(mug.x + 1, mug.y, C.coffee);
   put(mug.x + 2, mug.y, C.coffee);
   put(mug.x + 3, mug.y, C.coffee);
   put(mug.x + 5, mug.y + 1, C.mugShade);
   put(mug.x + 6, mug.y + 2, C.mugShade);
   put(mug.x + 6, mug.y + 3, C.mugShade);
   put(mug.x + 5, mug.y + 4, C.mugShade);

   // Lantern bracket, from the pier face to above the glass.
   const { lantern } = layout;
   const pierFace = cx + 16;
   for (let x = pierFace; x <= lantern.x; x++) put(x, lantern.y - 9, C.bracket, 0);
   put(lantern.x, lantern.y - 8, C.bracket, 0);
   put(lantern.x, lantern.y - 7, C.bracket, 0);
   put(pierFace, lantern.y - 8, C.bracket, 0);
   put(pierFace + 1, lantern.y - 7, C.bracket, 0);

   return { layout, base, lightable, opening };
};

/** A night colour as lantern light lands on it: k = 0 (none) to 1 (full). */
export const relight = (r: number, g: number, b: number, k: number): [number, number, number] => [
   // mostly multiplied, so the stone keeps its own texture and joints
   Math.min(255, r * (1 + 2.6 * k) + 16 * k),
   Math.min(255, g * (1 + 1.6 * k) + 8 * k),
   Math.min(255, b * (1 + 0.15 * k)),
];

const LEVELS = [0.74, 0.5, 0.3, 0.14]; // from the heart of the pool outward
export const NIGHT = LEVELS.length;
const POOL_DROP = 30; // the pool's centre sits this far below the glass
/** Light level by distance: 0 = the heart of the pool ... NIGHT = unlit. Dithered edges.
    The pool hangs below the lantern (its cap shades the wall above it), so it
    reaches the floor and never rings the figure's head. */
export const levelAt = (x: number, y: number, lx: number, ly: number, radius: number) => {
   if (radius <= 0) return NIGHT;
   const dx = x - lx;
   const below = y - (ly + POOL_DROP);
   const dy = below < 0 ? below * (y < ly - 4 ? 2.4 : 1.0) : below * 0.5;
   const v = Math.sqrt(dx * dx + dy * dy) / radius + (bayer(x, y) - 0.5) * 0.18;
   return v < 0.3 ? 0 : v < 0.55 ? 1 : v < 0.8 ? 2 : v < 1.05 ? 3 : NIGHT;
};

/** The set with the lantern's pool at `radius` art pixels, into `out` (RGBA, same size). */
export const composeLit = (set: SceneSet, radius: number, out: Uint8ClampedArray) => {
   const { base, lightable, layout } = set;
   const { w, h, lantern } = layout;
   for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
         const p = y * w + x;
         const i = p * 4;
         const lvl = lightable[p] ? levelAt(x, y, lantern.x, lantern.y, radius) : NIGHT;
         if (lvl === NIGHT) {
            out[i] = base[i];
            out[i + 1] = base[i + 1];
            out[i + 2] = base[i + 2];
         } else {
            const [r, g, b] = relight(base[i], base[i + 1], base[i + 2], LEVELS[lvl]);
            out[i] = r;
            out[i + 1] = g;
            out[i + 2] = b;
         }
         out[i + 3] = 255;
      }
   }
   // Wet paving: where the pool is full, the lantern glints back as broken
   // amber dashes, densest straight below it.
   for (let y = layout.floor + 1; y < h; y++) {
      if ((y - layout.floor) % 4 !== 2) continue;
      for (let x = 0; x < w; x++) {
         if (levelAt(x, y, lantern.x, lantern.y, radius) > 1) continue;
         const near = 1 - Math.min(1, Math.abs(x - lantern.x) / (radius * 0.6));
         if (noise(x, y, 5) > 0.2 + 0.55 * near) continue;
         const i = (y * w + x) * 4;
         out[i] = 150;
         out[i + 1] = 104;
         out[i + 2] = 44;
      }
   }
};

/** The lantern itself, drawn last so no light level touches it. */
export const drawLantern = (
   put: (x: number, y: number, c: string) => void,
   lx: number,
   ly: number,
   on: boolean,
   bright: boolean,
) => {
   for (let x = -3; x <= 3; x++) put(lx + x, ly - 6, C.lanternCap);
   for (let x = -2; x <= 2; x++) put(lx + x, ly - 5, C.lanternFrame);
   for (let y = -4; y <= 4; y++) {
      put(lx - 3, y + ly, C.lanternFrame);
      put(lx + 3, y + ly, C.lanternFrame);
      for (let x = -2; x <= 2; x++) put(lx + x, ly + y, on ? C.glass : C.glassOff);
   }
   if (on) for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) put(lx + x, ly + y, bright ? "#fff1c8" : C.core);
   for (let x = -2; x <= 2; x++) put(lx + x, ly + 5, C.lanternFrame);
   put(lx, ly + 6, C.lanternCap);
};
