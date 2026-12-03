/* Pure Web Audio atmospheric rain + gothic chamber composition inspired by
   Hollow Knight's City of Tears rain mood. Runs strictly opt-in on user toggle
   (Off by default), pauses automatically when hidden, and shares soft tactile
   chimes only while active. Audio-only so enabling Ambience never forces visual
   motion back on in Reduced mode. */

import type { WatchMode } from "@hooks/watchPreferenceContext";

export type AmbienceMode = "off" | "on";

const BPM = 60;
const STEP_SEC = 60 / BPM / 2; // eighth note ~0.5s

const MIDI = (note: number) => 440 * 2 ** ((note - 69) / 12);

// Original solemn E-minor chamber progression echoing cold rain & gothic stone halls:
// Em9 -> Cmaj7 -> Am9 -> Bsus4 -> B7 (sad descending fifth/minor-second motif in high piano/celesta)
const CHORDS: readonly (readonly [
   bass: number,
   pad: readonly number[],
   arp: readonly number[],
   bell: (number | null)[],
])[] = [
   // Bar 1: Em9
   [
      40,
      [52, 59, 62, 66],
      [64, 71, 74, 78, 76, 71, 74, 67],
      [83, null, null, 82, 79, null, 78, null],
   ],
   // Bar 2: Cmaj7 (#11 shimmer)
   [
      48,
      [55, 60, 64, 71],
      [67, 72, 76, 79, 76, 72, 74, 71],
      [84, null, 83, null, 79, null, 76, null],
   ],
   // Bar 3: Am9
   [
      45,
      [52, 57, 60, 64],
      [64, 69, 72, 76, 74, 72, 69, 64],
      [81, null, null, 79, 76, null, 74, null],
   ],
   // Bar 4: Bsus4 -> B7 leading tone sigh
   [
      47,
      [54, 59, 63, 66],
      [66, 71, 74, 78, 75, 71, 66, 63],
      [78, null, 76, null, 75, null, null, 74],
   ],
];

interface EngineState {
   ctx: AudioContext;
   master: GainNode;
   reverbSend: GainNode;
   rainFilter: BiquadFilterNode;
   rainGain: GainNode;
   hearthGain: GainNode;
   padFilter: BiquadFilterNode;
   bar: number;
   step: number;
   timer: number;
   watch: WatchMode;
   forgeMix: number;
   noiseBuf: AudioBuffer;
}

let engine: EngineState | null = null;
let enabled = false;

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

const createHallImpulse = (ctx: AudioContext): AudioBuffer => {
   const len = Math.floor(ctx.sampleRate * 2.8);
   const buf = ctx.createBuffer(2, len, ctx.sampleRate);
   for (let ch = 0; ch < 2; ch++) {
      const data = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) {
         const t = i / len;
         const decay = (1 - t) ** 2.4;
         data[i] = (Math.random() * 2 - 1) * decay;
      }
   }
   return buf;
};

const playNote = (
   st: EngineState,
   freq: number,
   at: number,
   dur: number,
   peak: number,
   type: OscillatorType,
   wet = 0.65,
   warmth = 1900,
) => {
   const { ctx, master, reverbSend } = st;
   const osc = ctx.createOscillator();
   const filter = ctx.createBiquadFilter();
   const gain = ctx.createGain();
   osc.type = type;
   osc.frequency.setValueAtTime(freq, at);
   filter.type = "lowpass";
   filter.frequency.setValueAtTime(warmth, at);
   filter.frequency.exponentialRampToValueAtTime(
      Math.max(320, warmth * 0.45),
      at + dur,
   );

   gain.gain.setValueAtTime(0.0001, at);
   gain.gain.linearRampToValueAtTime(peak, at + 0.025);
   gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);

   osc.connect(filter);
   filter.connect(gain);
   gain.connect(master);

   const send = ctx.createGain();
   send.gain.value = wet;
   gain.connect(send);
   send.connect(reverbSend);

   osc.start(at);
   osc.stop(at + dur + 0.05);
};

const playStringPad = (
   st: EngineState,
   notes: readonly number[],
   at: number,
   dur: number,
) => {
   const { ctx, padFilter, reverbSend } = st;
   for (const midi of notes) {
      for (const detune of [-5, 5]) {
         const osc = ctx.createOscillator();
         const gain = ctx.createGain();
         osc.type = "triangle";
         osc.frequency.setValueAtTime(MIDI(midi), at);
         osc.detune.setValueAtTime(detune, at);
         gain.gain.setValueAtTime(0.0001, at);
         gain.gain.linearRampToValueAtTime(0.024, at + dur * 0.35);
         gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
         osc.connect(gain);
         gain.connect(padFilter);
         gain.connect(reverbSend);
         osc.start(at);
         osc.stop(at + dur + 0.08);
      }
   }
};

const scheduleStep = () => {
   if (!engine || !enabled || engine.ctx.state !== "running") return;
   const st = engine;
   const now = st.ctx.currentTime + 0.04;
   const [bass, pad, arp, bell] = CHORDS[st.bar % CHORDS.length];
   const step = st.step;

   if (step === 0) {
      playStringPad(st, pad, now, STEP_SEC * 7.8);
      playNote(st, MIDI(bass), now, STEP_SEC * 6.5, 0.075, "sine", 0.55, 420);
   }

   const arpMidi = arp[step % arp.length];
   playNote(
      st,
      MIDI(arpMidi),
      now,
      STEP_SEC * 2.4,
      step === 0 ? 0.058 : 0.042,
      "triangle",
      0.7,
      st.watch === "twilight" ? 1600 : 1250,
   );

   const bellMidi = bell[step % bell.length];
   if (bellMidi !== null) {
      playNote(
         st,
         MIDI(bellMidi),
         now + 0.02,
         STEP_SEC * 3.1,
         0.028,
         "sine",
         0.9,
         2800,
      );
   }

   // Occasional gentle thunderous sub-swell or forge spark ember
   if (st.forgeMix > 0.15 && Math.random() < 0.38) {
      const pop = st.ctx.createBufferSource();
      pop.buffer = st.noiseBuf;
      const bp = st.ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1800 + Math.random() * 2400;
      bp.Q.value = 6;
      const g = st.ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.045 * st.forgeMix, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
      pop.connect(bp);
      bp.connect(g);
      g.connect(st.hearthGain);
      pop.start(now, Math.random() * 3, 0.09);
   }

   st.step = (step + 1) % 8;
   if (st.step === 0) st.bar = (st.bar + 1) % CHORDS.length;
};

const createEngine = (watch: WatchMode): EngineState => {
   const Ctx =
      globalThis.AudioContext ||
      (globalThis as unknown as { webkitAudioContext: typeof AudioContext })
         .webkitAudioContext;
   const ctx = new Ctx();
   const master = ctx.createGain();
   master.gain.value = 0.0001;
   master.connect(ctx.destination);

   const convolver = ctx.createConvolver();
   convolver.buffer = createHallImpulse(ctx);
   const reverbSend = ctx.createGain();
   reverbSend.gain.value = 0.55;
   reverbSend.connect(convolver);
   convolver.connect(master);

   const noiseBuf = createNoiseBuffer(ctx);

   const rainSrc = ctx.createBufferSource();
   rainSrc.buffer = noiseBuf;
   rainSrc.loop = true;
   const rainFilter = ctx.createBiquadFilter();
   rainFilter.type = "lowpass";
   rainFilter.frequency.value = watch === "twilight" ? 720 : 1080;
   const rainGain = ctx.createGain();
   rainGain.gain.value = watch === "twilight" ? 0.09 : 0.15;
   rainSrc.connect(rainFilter);
   rainFilter.connect(rainGain);
   rainGain.connect(master);
   rainSrc.start();

   const hearthGain = ctx.createGain();
   hearthGain.gain.value = 0.5;
   hearthGain.connect(master);

   const padFilter = ctx.createBiquadFilter();
   padFilter.type = "lowpass";
   padFilter.frequency.value = 680;
   padFilter.connect(master);

   const st: EngineState = {
      ctx,
      master,
      reverbSend,
      rainFilter,
      rainGain,
      hearthGain,
      padFilter,
      bar: 0,
      step: 0,
      timer: 0,
      watch,
      forgeMix: 0,
      noiseBuf,
   };
   return st;
};

export const startAmbience = (watch: WatchMode) => {
   if (typeof globalThis.window === "undefined") return;
   const Ctx =
      globalThis.AudioContext ||
      (globalThis as unknown as { webkitAudioContext?: typeof AudioContext })
         .webkitAudioContext;
   if (!Ctx) return;
   enabled = true;
   if (!engine) engine = createEngine(watch);
   engine.watch = watch;
   if (engine.ctx.state === "suspended") void engine.ctx.resume();
   const now = engine.ctx.currentTime;
   engine.master.gain.cancelScheduledValues(now);
   engine.master.gain.setValueAtTime(
      Math.max(engine.master.gain.value, 0.001),
      now,
   );
   engine.master.gain.exponentialRampToValueAtTime(0.75, now + 0.9);
   if (!engine.timer) {
      scheduleStep();
      engine.timer = window.setInterval(scheduleStep, STEP_SEC * 1000);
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
   engine.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
};

export const syncAmbienceWatch = (watch: WatchMode) => {
   if (!engine) return;
   engine.watch = watch;
   const now = engine.ctx.currentTime;
   engine.rainFilter.frequency.exponentialRampToValueAtTime(
      watch === "twilight" ? 720 : 1080,
      now + 0.8,
   );
   engine.rainGain.gain.linearRampToValueAtTime(
      watch === "twilight" ? 0.09 : 0.15,
      now + 0.8,
   );
};

export const setForgeProximity = (mix: number) => {
   if (!engine) return;
   engine.forgeMix = Math.max(0, Math.min(1, mix));
};

export const suspendForHiddenTab = (hidden: boolean) => {
   if (!engine || !enabled) return;
   if (hidden) void engine.ctx.suspend();
   else void engine.ctx.resume();
};

export const playUiChime = (kind: "copy" | "send" | "discover" | "switch") => {
   if (!enabled || !engine || engine.ctx.state !== "running") return;
   const now = engine.ctx.currentTime;
   if (kind === "copy") {
      playNote(engine, MIDI(76), now, 0.35, 0.035, "sine", 0.7, 2400);
      playNote(engine, MIDI(83), now + 0.06, 0.45, 0.03, "sine", 0.75, 2800);
   } else if (kind === "send") {
      playNote(engine, MIDI(71), now, 0.3, 0.032, "sine", 0.7, 2200);
      playNote(engine, MIDI(78), now + 0.07, 0.35, 0.032, "sine", 0.75, 2400);
      playNote(engine, MIDI(83), now + 0.14, 0.55, 0.034, "sine", 0.8, 2600);
   } else if (kind === "discover") {
      playNote(engine, MIDI(74), now, 0.4, 0.035, "triangle", 0.85, 2600);
      playNote(
         engine,
         MIDI(79),
         now + 0.09,
         0.45,
         0.035,
         "triangle",
         0.85,
         2600,
      );
      playNote(engine, MIDI(86), now + 0.18, 0.75, 0.038, "sine", 0.9, 3000);
   } else {
      playNote(engine, MIDI(76), now, 0.18, 0.02, "sine", 0.45, 1900);
   }
};
