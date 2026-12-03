import {
   useCallback,
   useEffect,
   useMemo,
   useState,
   type ReactNode,
} from "react";
import { AmbienceContext } from "./ambienceContext";
import useWatchPreference from "./useWatchPreference";
import {
   playUiChime,
   startAmbience,
   stopAmbience,
   suspendForHiddenTab,
   syncAmbienceWatch,
   type AmbienceMode,
} from "@utils/cityAmbience";

export const AmbienceProvider = ({ children }: { children: ReactNode }) => {
   const [ambience, setAmbience] = useState<AmbienceMode>("off");
   const { watchMode } = useWatchPreference();

   const updateAmbience = useCallback(
      (next: AmbienceMode) => {
         setAmbience(next);
         if (next === "on") {
            startAmbience(watchMode);
            playUiChime("switch");
         } else {
            stopAmbience();
         }
      },
      [watchMode],
   );

   useEffect(() => {
      syncAmbienceWatch(watchMode);
   }, [watchMode]);

   useEffect(() => {
      const onVis = () => suspendForHiddenTab(document.hidden);
      document.addEventListener("visibilitychange", onVis);
      return () => {
         document.removeEventListener("visibilitychange", onVis);
         stopAmbience();
      };
   }, []);

   const value = useMemo(
      () => ({ ambience, setAmbience: updateAmbience }),
      [ambience, updateAmbience],
   );

   return <AmbienceContext value={value}>{children}</AmbienceContext>;
};
