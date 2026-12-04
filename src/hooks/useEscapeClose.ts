import { useEffect } from "react";

/**
 * Escape closes an open window (a modal or the mobile menu). A layer above
 * it (the palette, an open gloss) that handled the press already called
 * preventDefault, so one press closes only the topmost layer.
 */
const useEscapeClose = (open: boolean, onClose: () => void) => {
   useEffect(() => {
      if (!open) return;
      const onKey = (e: KeyboardEvent) => {
         if (e.key !== "Escape" || e.defaultPrevented) return;
         e.preventDefault();
         onClose();
      };
      document.addEventListener("keydown", onKey);
      return () => document.removeEventListener("keydown", onKey);
   }, [open, onClose]);
};

export default useEscapeClose;
