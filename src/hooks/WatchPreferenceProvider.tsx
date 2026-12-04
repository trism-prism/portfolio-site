import {
   useCallback,
   useEffect,
   useMemo,
   useState,
   type ReactNode,
} from "react";
import {
   WatchPreferenceContext,
   type WatchMode,
} from "./watchPreferenceContext";

const STORAGE_KEY = "portfolio-watch-mode";
const MODES = new Set<WatchMode>(["downpour", "twilight"]);

const readWatch = (): WatchMode => {
   if (globalThis.window == null) return "downpour";
   try {
      const stored = globalThis.localStorage.getItem(STORAGE_KEY);
      return MODES.has(stored as WatchMode)
         ? (stored as WatchMode)
         : "downpour";
   } catch {
      return "downpour";
   }
};

export const WatchPreferenceProvider = ({
   children,
}: {
   children: ReactNode;
}) => {
   const [watchMode, setWatchMode] = useState<WatchMode>(readWatch);

   const updateWatchMode = useCallback((next: WatchMode) => {
      setWatchMode(next);
      try {
         globalThis.localStorage.setItem(STORAGE_KEY, next);
      } catch {
         // Storage may be unavailable in restricted sessions.
      }
   }, []);

   useEffect(() => {
      document.documentElement.dataset.watch = watchMode;
   }, [watchMode]);

   const value = useMemo(
      () => ({ watchMode, setWatchMode: updateWatchMode }),
      [watchMode, updateWatchMode],
   );

   return (
      <WatchPreferenceContext value={value}>{children}</WatchPreferenceContext>
   );
};
