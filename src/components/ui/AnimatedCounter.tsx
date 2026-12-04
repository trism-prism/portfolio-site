import { useEffect, useMemo, useRef, useState } from "react";
import { useInView } from "motion/react";
import useMotionPreference from "@hooks/useMotionPreference";

interface Props {
   value: string | number;
   /** One step smaller, for counters set three across on a phone. */
   compact?: boolean;
   /** Take the size and colour of the text around it, for a value in a label. */
   inline?: boolean;
}

const isDigit = (ch: string | undefined) =>
   ch !== undefined && ch >= "0" && ch <= "9";

/**
 * Split a display value into an optional prefix (e.g. "~"), the number
 * (thousands separators and one decimal point allowed, e.g. "1,800" or
 * "9.5") and a trailing suffix (e.g. "+", "k", "/10"). A single left-to-right
 * scan, so no input can make it backtrack.
 */
const parseCounterValue = (str: string) => {
   let start = 0;
   while (start < str.length && !isDigit(str[start])) start++;
   if (start === str.length) {
      return {
         prefix: "",
         numericValue: 0,
         decimals: 0,
         grouped: false,
         suffix: str,
      };
   }
   let end = start;
   while (isDigit(str[end]) || str[end] === ",") end++;
   if (str[end] === "." && isDigit(str[end + 1])) {
      end++;
      while (isDigit(str[end])) end++;
   }
   const num = str.slice(start, end);
   const dot = num.indexOf(".");
   return {
      prefix: str.slice(0, start),
      numericValue: Number.parseFloat(num.replaceAll(",", "")),
      decimals: dot === -1 ? 0 : num.length - dot - 1,
      grouped: num.includes(","),
      suffix: str.slice(end),
   };
};

/** The count-up (spec 6.07, 7): 450 ms on cubic-bezier(0.22, 1, 0.36, 1),
    close enough as a quintic ease-out. */
const COUNT_MS = 450;
const easeOut = (t: number) => 1 - (1 - t) ** 5;

/**
 * A number that counts up once half in view, as plain text: no digit reels,
 * so nothing is clipped mid-roll, and lining tabular figures so the width
 * never wobbles (spec 6.07). Reduced shows the final value at once.
 */
const AnimatedCounter = ({
   value,
   compact = false,
   inline = false,
}: Readonly<Props>) => {
   const ref = useRef<HTMLSpanElement>(null);
   const { reducedMotion } = useMotionPreference();
   const inView = useInView(ref, { once: true, amount: 0.5 });
   const { prefix, numericValue, decimals, grouped, suffix } = useMemo(
      () => parseCounterValue(String(value)),
      [value],
   );
   const [counted, setCounted] = useState(0);
   const shown = reducedMotion ? numericValue : counted;

   useEffect(() => {
      if (reducedMotion || !inView) return;
      let frame = 0;
      const start = performance.now();
      const step = (now: number) => {
         const t = Math.min(1, (now - start) / COUNT_MS);
         setCounted(numericValue * easeOut(t));
         if (t < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
      return () => cancelAnimationFrame(frame);
   }, [inView, numericValue, reducedMotion]);

   const text = shown.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      useGrouping: grouped,
   });

   // Short suffixes ("+", "k") read as part of the number; long ones
   // (" merged + 12 open") are annotations and shrink so they don't dominate.
   const suffixIsAnnotation = suffix.trim().length > 2;

   return (
      <span
         ref={ref}
         className={inline ? "lh-tabular" : "lh-counter lh-tabular"}
         data-compact={compact || undefined}
      >
         {/* The real value for screen readers and print; the count-up is
             for the eye. */}
         <span className="sr-only lh-counter-real">{String(value)}</span>
         <span className="lh-counter-shown" aria-hidden="true">
            {prefix && <span>{prefix}</span>}
            <span>{text}</span>
            {suffix && (
               <span
                  style={
                     suffixIsAnnotation
                        ? { fontSize: "0.5em", fontWeight: 600 }
                        : undefined
                  }
               >
                  {suffix}
               </span>
            )}
         </span>
      </span>
   );
};

export default AnimatedCounter;
