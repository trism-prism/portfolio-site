/* The travelling mascot (rounds 82 to 88): when it moves, that it is never at
   two places, and what its heading places play. */

import { render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
   clipLength,
   PLACE_SHEETS,
   perchOffset,
   placeFrame,
} from "@components/mascot/places";
import {
   placeAt,
   screenShare,
   SHARE,
   TELEPORT,
   visibility,
} from "@components/mascot/travel";

/** Out, then the hand-over (answer 11). */
const HANDOFF = TELEPORT.outMs + TELEPORT.handoffMs;
import Mascot from "@components/ui/Mascot";
import { MotionPreferenceProvider } from "@hooks/MotionPreferenceProvider";
import { getShownPlace, registerPlace, travelTo } from "@utils/mascotState";

const VH = 800;
/** A section whose top is `top` px down the screen. */
const at = (top: number, height = 2000) => ({ top, bottom: top + height });

describe("where the mascot belongs", () => {
   it("measures the share of the screen a section covers", () => {
      expect(screenShare(at(0), VH)).toBe(1);
      expect(screenShare(at(VH / 2), VH)).toBe(0.5);
      expect(screenShare(at(-1900), VH)).toBeCloseTo(100 / VH);
      expect(screenShare(at(VH), VH)).toBe(0);
   });

   it("moves to a place once its section covers enough of the screen", () => {
      const edge = VH * (1 - SHARE);
      expect(placeAt("hero", { projects: at(edge) }, false, VH)).toBe(
         "projects",
      );
      expect(placeAt("hero", { projects: at(edge + 1) }, false, VH)).toBe(
         "hero",
      );
   });

   it("stays at the last place reached between places", () => {
      const away = { hero: at(-3000, 900), contact: at(2000) };
      expect(placeAt("projects", away, false, VH)).toBe("projects");
      expect(placeAt("footer", away, false, VH)).toBe("footer");
   });

   it("returns to the T at the top", () => {
      expect(
         placeAt(
            "projects",
            { hero: at(0, VH), projects: at(5000) },
            false,
            VH,
         ),
      ).toBe("hero");
   });

   it("counts a tall section by the screen it fills (answer 11)", () => {
      // Projects on a phone: 4000 px tall, filling the screen, 20 % of it shown
      expect(visibility(at(-400, 4000), VH)).toBe(1);
      expect(placeAt("hero", { projects: at(-400, 4000) }, false, VH)).toBe(
         "projects",
      );
      // a short section wholly in view counts by its own share
      expect(visibility(at(100, 200), VH)).toBe(1);
   });

   it("is the footer's figure whenever that is on screen", () => {
      expect(placeAt("contact", { contact: at(0, 700) }, true, VH)).toBe(
         "footer",
      );
      expect(placeAt("footer", { contact: at(0, 700) }, false, VH)).toBe(
         "contact",
      );
   });
});

describe("never two on screen", () => {
   let unregister: (() => void)[] = [];
   const seen = { hero: true, projects: true };

   beforeEach(() => {
      vi.useFakeTimers();
      travelTo("hero", true);
      seen.hero = true;
      seen.projects = true;
      unregister = (["hero", "projects"] as const).map((place) =>
         registerPlace(place, () => seen[place]),
      );
   });
   afterEach(() => {
      for (const off of unregister) off();
      travelTo("hero", true);
      vi.useRealTimers();
   });

   it("vanishes from a place on screen before it appears at the next", () => {
      travelTo("projects");
      expect(getShownPlace()).toBeNull();
      vi.advanceTimersByTime(HANDOFF - 1);
      expect(getShownPlace()).toBeNull();
      vi.advanceTimersByTime(1);
      expect(getShownPlace()).toBe("projects");
   });

   it("appears at once when the old place is off screen", () => {
      seen.hero = false;
      travelTo("projects");
      expect(getShownPlace()).toBe("projects");
   });

   it("lands on the newest target of a move under way", () => {
      travelTo("projects");
      travelTo("contact");
      vi.advanceTimersByTime(HANDOFF);
      expect(getShownPlace()).toBe("contact");
   });

   it("leaves a heading for the footer's figure, which needs no spell to leave", () => {
      seen.hero = false;
      travelTo("projects");
      travelTo("footer");
      expect(getShownPlace()).toBeNull();
      vi.advanceTimersByTime(HANDOFF);
      expect(getShownPlace()).toBe("footer");
      travelTo("contact");
      expect(getShownPlace()).toBe("contact");
   });

   it("holds the bench's figure back until ours has vanished", () => {
      const held = () =>
         document.documentElement.hasAttribute("data-mascot-leaving");
      travelTo("footer");
      expect(held()).toBe(true);
      vi.advanceTimersByTime(HANDOFF);
      expect(held()).toBe(false);
      expect(getShownPlace()).toBe("footer");
      travelTo("hero");
      travelTo("projects");
      expect(held()).toBe(false);
   });

   it("snaps without the spell when asked to (Reduced)", () => {
      travelTo("projects", true);
      expect(getShownPlace()).toBe("projects");
      travelTo("hero", true);
      expect(getShownPlace()).toBe("hero");
   });
});

describe("the heading places", () => {
   it("has a host at every section", () => {
      const perches = (["about", "projects", "contact"] as const).map(
         (id) =>
            render(
               <MotionPreferenceProvider>
                  <Mascot sectionId={id} />
               </MotionPreferenceProvider>,
            ).container.querySelector(".mascot-perch") !== null,
      );
      expect(perches).toEqual([true, true, true]);
   });

   it("keeps each sheet's clips inside its frames", () => {
      for (const sheet of Object.values(PLACE_SHEETS)) {
         const used = Object.values(sheet.clips).flatMap((clip) =>
            clip.hold.map((_, i) =>
               placeFrame(
                  clip,
                  clip.hold.slice(0, i).reduce((a, b) => a + b, 0),
                  false,
               ),
            ),
         );
         expect(new Set(used).size).toBe(sheet.frames);
         expect(Math.max(...used)).toBe(sheet.frames - 1);
         expect(sheet.anchor.x).toBeLessThan(sheet.frameWidth);
         expect(sheet.anchor.y).toBeLessThan(sheet.frameHeight);
      }
   });

   it("hammers at Projects, and taps its foot at Contact", () => {
      const forge = PLACE_SHEETS.projects.clips.rest;
      const strikes = new Set(
         Array.from({ length: 40 }, (_, i) =>
            placeFrame(forge, (i * clipLength(forge)) / 40, true),
         ),
      );
      expect(strikes.size).toBeGreaterThan(3);
      const tap = PLACE_SHEETS.contact.clips.rest;
      const frames = new Set(
         Array.from({ length: 20 }, (_, i) =>
            placeFrame(tap, (i * clipLength(tap)) / 20, true),
         ),
      );
      expect(frames.size).toBeGreaterThan(3);
      expect(placeFrame(tap, clipLength(tap), true)).toBe(tap.start);
   });

   it("plays a gesture once and holds its last frame", () => {
      for (const { clips } of Object.values(PLACE_SHEETS)) {
         const { gesture } = clips;
         const end = gesture.start + gesture.hold.length - 1;
         expect(placeFrame(gesture, 0, false)).toBe(gesture.start);
         expect(placeFrame(gesture, clipLength(gesture) + 500, false)).toBe(
            end,
         );
      }
   });

   it("stands its boots on the rule, and sits its seat on it", () => {
      const stand = PLACE_SHEETS.projects;
      const seat = PLACE_SHEETS.contact;
      expect(perchOffset("projects").top).toBe(-(stand.anchor.y + 1));
      expect(perchOffset("contact").top).toBe(-seat.anchor.y);
      expect(perchOffset("contact").left).toBe(-seat.anchor.x);
   });
});
