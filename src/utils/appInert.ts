/* While a window (ModalShell) is open, the page behind it is inert: no
   focus, no clicks, nothing for a screen reader's browse mode to wander
   into. Windows render in a portal beside #root, so they stay live. Holds
   are counted, so a window opened over another keeps the page inert. */

let holds = 0;

/** Makes #root inert until the returned release runs. */
export const holdAppInert = () => {
   const root = document.getElementById("root");
   holds += 1;
   if (root) root.inert = true;
   let released = false;
   return () => {
      if (released) return;
      released = true;
      holds -= 1;
      if (holds === 0 && root) root.inert = false;
   };
};
