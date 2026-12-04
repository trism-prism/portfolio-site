import { beforeEach, describe, expect, it, vi } from "vitest";
import type { MascotHandle } from "@utils/heroMascotBridge";

/* The intro's hold on the hero mascot (final review H2): a mascot that
   registers after the intro already let go must still go to rest. */

const handle = () => {
   const rest = vi.fn();
   const h: MascotHandle = {
      hand: () => ({ x: 0, y: 0 }),
      chest: () => ({ x: 0, y: 0 }),
      setPose: () => {},
      narrow: () => false,
      depart: () => {},
      setLight: () => {},
      rest,
   };
   return { h, rest };
};

const fresh = async () => {
   vi.resetModules();
   return import("@utils/heroMascotBridge");
};

const flush = () => new Promise<void>((resolve) => queueMicrotask(resolve));

describe("hero mascot bridge", () => {
   beforeEach(() => {
      vi.resetModules();
   });

   it("rests a mascot that registers after the release (slow load)", async () => {
      const bridge = await fresh();
      bridge.holdMascot();
      bridge.releaseMascot(); // the intro stopped waiting
      const { h, rest } = handle();
      bridge.registerMascot(h);
      await flush();
      expect(bridge.isMascotHeld()).toBe(false);
      expect(rest).toHaveBeenCalledTimes(1);
   });

   it("rests a registered mascot on release, once", async () => {
      const bridge = await fresh();
      bridge.holdMascot();
      const { h, rest } = handle();
      bridge.registerMascot(h);
      await flush();
      expect(rest).not.toHaveBeenCalled();
      bridge.releaseMascot();
      await flush();
      expect(rest).toHaveBeenCalledTimes(1);
   });

   it("leaves a mascot alone when there was no intro", async () => {
      const bridge = await fresh();
      bridge.releaseMascot(); // the intro never ran
      const { h, rest } = handle();
      bridge.registerMascot(h);
      await flush();
      expect(rest).not.toHaveBeenCalled();
   });

   it("does not rest a mascot replaced before the microtask runs", async () => {
      const bridge = await fresh();
      bridge.holdMascot();
      bridge.releaseMascot();
      const first = handle();
      const unregister = bridge.registerMascot(first.h);
      unregister();
      await flush();
      expect(first.rest).not.toHaveBeenCalled();
   });
});
