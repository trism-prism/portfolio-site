import { createContext } from "react";
import type { AmbienceMode } from "@utils/cityAmbience";

export interface AmbienceContextValue {
   ambience: AmbienceMode;
   setAmbience: (next: AmbienceMode) => void;
}

export const AmbienceContext = createContext<AmbienceContextValue>({
   ambience: "off",
   setAmbience: () => {},
});
