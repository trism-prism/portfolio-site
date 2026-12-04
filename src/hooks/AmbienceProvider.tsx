import {
   useCallback,
   useEffect,
   useMemo,
   useState,
   type ReactNode,
} from "react";
import { AmbienceContext } from "./ambienceContext";
import useWatchPreference from "./useWatchPreference";
import useMotionPreference from "./useMotionPreference";
import {
   playUiChime,
   setMusicPlayback,
   startAmbience,
   stopAmbience,
   suspendForHiddenTab,
   syncAmbienceEnvironment,
   type AmbienceMode,
   type MusicMode,
} from "@utils/cityAmbience";

export const AmbienceProvider = ({ children }: { children: ReactNode }) => {
   const [ambience, setAmbience] = useState<AmbienceMode>("off");
   const [music, setMusic] = useState<MusicMode>("off");
   const { watchMode } = useWatchPreference();
   const { reducedMotion } = useMotionPreference();

   const updateAmbience = useCallback(
      (next: AmbienceMode) => {
         setAmbience(next);
         if (next === "on") {
            startAmbience({ watchMode, reducedMotion });
            playUiChime("switch");
         } else {
            stopAmbience();
         }
      },
      [watchMode, reducedMotion],
   );

   const updateMusic = useCallback((next: MusicMode) => {
      setMusic(next);
      setMusicPlayback(next);
   }, []);

   useEffect(() => {
      syncAmbienceEnvironment({ watchMode, reducedMotion });
   }, [watchMode, reducedMotion]);

   useEffect(() => {
      const onVis = () => suspendForHiddenTab(document.hidden);
      document.addEventListener("visibilitychange", onVis);
      return () => {
         document.removeEventListener("visibilitychange", onVis);
         stopAmbience();
         setMusicPlayback("off");
      };
   }, []);

   const value = useMemo(
      () => ({
         ambience,
         setAmbience: updateAmbience,
         music,
         setMusic: updateMusic,
      }),
      [ambience, updateAmbience, music, updateMusic],
   );

   return <AmbienceContext value={value}>{children}</AmbienceContext>;
};
