/* The two seeded sources the pixel art draws from, so every picture is the
   same on every load. */

/** A Park-Miller generator: each call returns the next value, 0 to 1. */
export const rng = (seed: number) => {
   let s = seed;
   return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
   };
};

/** A small seeded hash of two integers, 0 to 1: a pure function of its
    arguments, so a particle or a pixel can be drawn at any time (seekable). */
export const hash2 = (x: number, y: number) => {
   const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
   return v - Math.floor(v);
};
