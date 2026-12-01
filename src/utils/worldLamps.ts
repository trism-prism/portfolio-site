/* Where the world's lights are on the first screen, in viewport CSS px at
   scroll 0 (World.tsx sets them once painted). The intro lights them in a
   chain from the hero's lantern (lanternIntro.ts). */

export interface WorldLamp {
   x: number;
   y: number;
}

let lamps: WorldLamp[] = [];

export const setWorldLamps = (next: WorldLamp[]) => {
   lamps = next;
};

export const getWorldLamps = () => lamps;
