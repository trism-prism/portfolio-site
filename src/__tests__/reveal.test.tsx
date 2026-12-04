import { useState } from "react";
import {
   act,
   fireEvent,
   render,
   screen,
   waitFor,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { MotionConfig, motion, type Variants } from "motion/react";
import useReveal from "@hooks/useReveal";

/* A child that mounts after its section has revealed (a Fast Refresh
   remount, a re-keyed row, a layout swap, a lazy piece arriving late) ends
   visible. Under the old `whileInView="visible"` + `once` trigger it inherited
   only `initial="hidden"` and stayed at opacity 0 on screen (2026-11-27). */

const observed: {
   callback: IntersectionObserverCallback;
   elements: Element[];
}[] = [];
const original = globalThis.IntersectionObserver;

class ControlledObserver {
   entry: (typeof observed)[number];
   constructor(callback: IntersectionObserverCallback) {
      this.entry = { callback, elements: [] };
      observed.push(this.entry);
   }
   observe(element: Element) {
      this.entry.elements.push(element);
   }
   unobserve() {}
   disconnect() {}
   takeRecords() {
      return [];
   }
}

const scrollIntoViewOf = (target: Element) => {
   for (const { callback, elements } of observed) {
      if (!elements.includes(target)) continue;
      callback(
         [
            {
               isIntersecting: true,
               target,
               boundingClientRect: new DOMRect(),
               intersectionRect: new DOMRect(),
               intersectionRatio: 1,
               rootBounds: null,
               time: 0,
            },
         ],
         {} as IntersectionObserver,
      );
   }
};

afterEach(() => {
   observed.length = 0;
   Object.defineProperty(globalThis, "IntersectionObserver", {
      configurable: true,
      writable: true,
      value: original,
   });
});

const fade: Variants = {
   hidden: { opacity: 0 },
   visible: { opacity: 1, transition: { duration: 0 } },
};

const Section = () => {
   const reveal = useReveal();
   const [cards, setCards] = useState(["first"]);
   return (
      <>
         <motion.div data-testid="section" {...reveal} variants={fade}>
            {cards.map((card) => (
               <motion.p key={card} data-testid={card} variants={fade}>
                  {card}
               </motion.p>
            ))}
         </motion.div>
         <button type="button" onClick={() => setCards(["late"])}>
            remount
         </button>
      </>
   );
};

it("keeps a card that mounts after the reveal visible", async () => {
   Object.defineProperty(globalThis, "IntersectionObserver", {
      configurable: true,
      writable: true,
      value: ControlledObserver,
   });
   render(
      <MotionConfig reducedMotion="never">
         <Section />
      </MotionConfig>,
   );

   expect(screen.getByTestId("first").style.opacity).toBe("0");
   await act(async () => scrollIntoViewOf(screen.getByTestId("section")));
   await waitFor(() =>
      expect(screen.getByTestId("first").style.opacity).toBe("1"),
   );

   // The section's reveal is spent; the card that replaces the first one
   // mounts now and must not wait on it.
   fireEvent.click(screen.getByRole("button", { name: "remount" }));
   await waitFor(() =>
      expect(screen.getByTestId("late").style.opacity).toBe("1"),
   );
});

it("holds the reveal until the element is in view", async () => {
   Object.defineProperty(globalThis, "IntersectionObserver", {
      configurable: true,
      writable: true,
      value: ControlledObserver,
   });
   vi.useFakeTimers();
   try {
      render(<Section />);
      act(() => vi.advanceTimersByTime(50));
      expect(screen.getByTestId("first").style.opacity).toBe("0");
   } finally {
      vi.useRealTimers();
   }
   expect(observed.some(({ elements }) => elements.length > 0)).toBe(true);
});
