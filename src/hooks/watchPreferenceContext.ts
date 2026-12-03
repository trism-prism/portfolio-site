import { createContext } from "react";

export type WatchMode = "downpour" | "twilight";

export interface WatchPreferenceContextValue {
   watchMode: WatchMode;
   setWatchMode: (next: WatchMode) => void;
}

export const WatchPreferenceContext =
   createContext<WatchPreferenceContextValue>({
      watchMode: "downpour",
      setWatchMode: () => {},
   });
