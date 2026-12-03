/* City ambience Web Audio engine: stereo atmospheric rainfall noise, #projects
   hearth ember crackle, and soft UI tactile chimes, plus a future custom track
   playback slot (`CUSTOM_MUSIC_SRC`). Zero procedural music generation.
   Synchronized live with `Motion` (`reduced` silences visual-matched rain and
   hearth loops) and `Watch` (`twilight` softens rainfall volume/filter). */

import type { WatchMode } from "@hooks/watchPreferenceContext";

export type AmbienceMode = "off" | "on";
export type MusicMode = "off" | "on";

/** Set a custom audio asset URL here (e.g. "/audio/city-of-tears.mp3") when
 *  ready to add personal background music; unlocks the hidden Music setting. */
export const CUSTOM_MUSIC_SRC: string | null = null;
export const HAS_CUSTOM_MUSIC = Boolean(CUSTOM_MUSIC_SRC);

export interface AmbienceEnv {
   watchMode: WatchMode;
   reducedMotion: boolean;
}

interface EngineState {
   ctx: AudioContext;
   master: GainNode;
   rainFilter: BiquadFilterNode;
   rainGain: GainNode;
   hearthGain: GainNode;
   noiseBuf: AudioBuffer;
   timer: number;
   env: AmbienceEnv;
   forgeMix: number;
}

let engine: EngineState | null = null;
let enabled = false;
let musicEnabled = false;
let musicAudio: HTMLAudioElement | null = null;

const createNoiseBuffer = (ctx: AudioContext, seconds = 4): AudioBuffer => {
   const len = Math.floor(ctx.sampleRate * seconds);
   const buf = ctx.createBuffer(2, len, ctx.sampleRate);
   for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < len; i++) {
         const w = Math.random() * 2 - 1;
         b0 = 0.997 * b0 + w * 0.029;
         b1 = 0.985 * b1 + w * 0.032;
         b2 = 0.95 * b2 + w * 0.048;
         data[i] = (b0 + b1 + b2 + w * 0.08) * 0.35;
      }
   }
   return buf;
};

const targetRainGain = ({ watchMode, reducedMotion }: AmbienceEnv) => {
   // Reduced motion hides all visual rain, so keep auditory rain silent to match.
   if (reducedMotion) return 0;
   return watchMode === "twilight" ? 0.065 : 0.16;
};

const targetRainFreq = ({ watchMode }: AmbienceEnv) =>
   watchMode === "twilight" ? 720 : 1080;

const scheduleHearthTick = () => {
   const st = engine;
   if (!st || !enabled || st.ctx.state !== "running") return;
   // Only crackle near #projects when visual forge motion is running.
   if (!st.env.reducedMotion && st.forgeMix > 0.15 && Math.random() < 0.42) {
      const now = st.ctx.currentTime + 0.02;
      const pop = st.ctx.createBufferSource();
      pop.buffer = st.noiseBuf;
      const bp = st.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1750 + Math.random() * 2300;
      bp.Q.value = 5.5;
      const g = st.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.048 * st.forgeMix, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);
      pop.connect(bp);
      bp.connect(g);
      g.connect(st.hearthGain);
      pop.start(now, Math.random() * 3, 0.095);
   }
};

const createEngine = (env: AmbienceEnv): EngineState => {
   const Ctx =
      globalThis.AudioContext ||
      (globalThis as unknown as { webkitAudioContext: typeof AudioContext })
         .webkitAudioContext;
   const ctx = new Ctx();
   const master = ctx.createGain();
   master.gain.value = 0.0001;
   master.connect(ctx.destination);

   const noiseBuf = createNoiseBuffer(ctx);
   const rainSrc = ctx.createBufferSource();
   rainSrc.buffer = noiseBuf;
   rainSrc.loop = true;

   const rainFilter = ctx.createBiquadFilter();
   rainFilter.type = "lowpass";
   rainFilter.frequency.value = targetRainFreq(env);

   const rainGain = ctx.createGain();
   rainGain.gain.value = targetRainGain(env);

   rainSrc.connect(rainFilter);
   rainFilter.connect(rainGain);
   rainGain.connect(master);
   rainSrc.start();

   const hearthGain = ctx.createGain();
   hearthGain.gain.value = 0.55;
   hearthGain.connect(master);

   return {
      ctx,
      master,
      rainFilter,
      rainGain,
      hearthGain,
      noiseBuf,
      timer: 0,
      env,
      forgeMix: 0,
   };
};

export const startAmbience = (env: AmbienceEnv) => {
   if (typeof globalThis.window === "undefined") return;
   const Ctx =
      globalThis.AudioContext ||
      (globalThis as unknown as { webkitAudioContext?: typeof AudioContext })
         .webkitAudioContext;
   if (!Ctx) return;
   enabled = true;
   if (!engine) engine = createEngine(env);
   engine.env = env;
   if (engine.ctx.state === "suspended") void engine.ctx.resume();
   const now = engine.ctx.currentTime;
   engine.rainFilter.frequency.setValueAtTime(targetRainFreq(env), now);
   engine.rainGain.gain.setValueAtTime(targetRainGain(env), now);
   engine.master.gain.cancelScheduledValues(now);
   engine.master.gain.setValueAtTime(
      Math.max(engine.master.gain.value, 0.001),
      now,
   );
   engine.master.gain.exponentialRampToValueAtTime(0.75, now + 0.65);
   if (!engine.timer) {
      engine.timer = window.setInterval(scheduleHearthTick, 450);
   }
};

export const stopAmbience = () => {
   enabled = false;
   if (!engine) return;
   window.clearInterval(engine.timer);
   engine.timer = 0;
   const now = engine.ctx.currentTime;
   engine.master.gain.cancelScheduledValues(now);
   engine.master.gain.setValueAtTime(
      Math.max(engine.master.gain.value, 0.001),
      now,
   );
   engine.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
};

export const syncAmbienceEnvironment = (env: AmbienceEnv) => {
   if (!engine) return;
   engine.env = env;
   const now = engine.ctx.currentTime;
   engine.rainFilter.frequency.exponentialRampToValueAtTime(
      targetRainFreq(env),
      now + 0.5,
   );
   engine.rainGain.gain.linearRampToValueAtTime(targetRainGain(env), now + 0.5);
};

export const setForgeProximity = (mix: number) => {
   if (!engine) return;
   engine.forgeMix = Math.max(0, Math.min(1, mix));
};

export const setMusicPlayback = (mode: MusicMode) => {
   musicEnabled = mode === "on";
   if (!CUSTOM_MUSIC_SRC || typeof Audio === "undefined") {
      musicAudio?.pause();
      return;
   }
   if (!musicAudio) {
      musicAudio = new Audio(CUSTOM_MUSIC_SRC);
      musicAudio.loop = true;
      musicAudio.volume = 0.45;
   }
   if (musicEnabled) void musicAudio.play().catch(() => {});
   else musicAudio.pause();
};

export const suspendForHiddenTab = (hidden: boolean) => {
   if (hidden) {
      if (engine && enabled) void engine.ctx.suspend();
      musicAudio?.pause();
   } else {
      if (engine && enabled) void engine.ctx.resume();
      if (musicAudio && musicEnabled) void musicAudio.play().catch(() => {});
   }
};

const chimeTone = (
   st: EngineState,
   freq: number,
   at: number,
   dur: number,
   peak: number,
   type: OscillatorType = "sine",
) => {
   const osc = st.ctx.createOscillator();
   const g = st.ctx.createGain();
   osc.type = type;
   osc.frequency.setValueAtTime(freq, at);
   g.gain.setValueAtTime(0.0001, at);
   g.gain.linearRampToValueAtTime(peak, at + 0.015);
   g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
   osc.connect(g);
   g.connect(st.master);
   osc.start(at);
   osc.stop(at + dur + 0.04);
};

export const playUiChime = (kind: "copy" | "send" | "discover" | "switch") => {
   if (!enabled || !engine || engine.ctx.state !== "running") return;
   const now = engine.ctx.currentTime;
   if (kind === "copy") {
      chimeTone(engine, 659.25, now, 0.28, 0.032, "sine");
      chimeTone(engine, 987.77, now + 0.055, 0.36, 0.028, "sine");
   } else if (kind === "send") {
      chimeTone(engine, 493.88, now, 0.25, 0.03, "sine");
      chimeTone(engine, 739.99, now + 0.065, 0.3, 0.03, "sine");
      chimeTone(engine, 987.77, now + 0.13, 0.45, 0.032, "sine");
   } else if (kind === "discover") {
      chimeTone(engine, 587.33, now, 0.34, 0.032, "triangle");
      chimeTone(engine, 783.99, now + 0.08, 0.4, 0.032, "triangle");
      chimeTone(engine, 1174.66, now + 0.16, 0.6, 0.034, "sine");
   } else {
      chimeTone(engine, 659.25, now, 0.16, 0.02, "sine");
   }
};
