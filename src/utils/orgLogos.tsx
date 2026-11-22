import type { ReactNode } from "react";

/**
 * Organization mark for experience/education cards, drawn `size` px tall.
 * Every organization gets the same neutral placeholder: a plain rounded
 * square labelled [Logo]. The real marks are removed (see
 * docs/redesign/REPLACE-BEFORE-PUBLIC.md). `name` and `maxWidth` keep the
 * signature callers already use.
 */
export const getOrgLogo = (
   _name: string,
   size = 18,
   maxWidth = Infinity,
): ReactNode => {
   const width = Math.min(size, maxWidth);
   return (
      <svg
         width={width}
         height={size}
         viewBox="0 0 40 40"
         aria-hidden="true"
         focusable="false"
         style={{ flexShrink: 0 }}
      >
         <rect
            x="1"
            y="1"
            width="38"
            height="38"
            rx="9"
            fill="rgb(var(--ch-white) / 0.1)"
            stroke="rgb(var(--ch-white) / 0.35)"
            strokeWidth="1.5"
         />
         <text
            x="20"
            y="23"
            textAnchor="middle"
            fontSize="9"
            fontFamily="sans-serif"
            fill="rgb(var(--ch-white) / 0.75)"
         >
            [Logo]
         </text>
      </svg>
   );
};
