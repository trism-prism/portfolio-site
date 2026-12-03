import { createContext } from "react";
import type { AmbienceMode, MusicMode } from "@utils/cityAmbience";

export interface AmbienceContextValue {
   ambience: AmbienceMode;
   setAmbience: (next: AmbienceMode) => void;
   music: MusicMode;
   setMusic: (next: MusicMode) => void;
}

export const AmbienceContext = createContext<AmbienceContextValue>({
   ambience: "off",
   setAmbience: () => {},
   music: "off",
   setMusic: () => {},
});
