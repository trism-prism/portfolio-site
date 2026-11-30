import { useState, useEffect, useMemo, useRef } from "react";
import { motion } from "motion/react";
import usePauseOffscreen, { SECTION_MARGIN } from "@hooks/usePauseOffscreen";
import useBreakpoint from "@hooks/useBreakpoint";
import { LOADING, type LoadState } from "@/types/loadState";
import { getContactOptions } from "@data/contact";
import { getName } from "@data/personal";
import { getUiCopy } from "@data/ui";
import { fillTemplate } from "@utils/fillTemplate";
import { segments } from "@utils/accentSegments";
import FooterStage from "./FooterStage";
import FooterCredit from "./FooterCredit";
import FooterSocial from "./FooterSocial";
import HoldToCopy from "./HoldToCopy";
import SlideToContact from "./SlideToContact";
import {
   FOOTER_SCENE_IDS,
   type FooterSceneEmailEvents,
   type FooterSceneId,
} from "./scenes/types";
import "./footer.css";
import MotionPreferenceControl from "@components/ui/MotionPreferenceControl";

const COPY = getUiCopy().footer;
const CURRENT_YEAR = new Date().getFullYear();
// The lantern alone (round 21): the other scenes and the switcher are gone.
const SCENE: FooterSceneId = FOOTER_SCENE_IDS[0];

const KONAMI: string[] = [
   "ArrowUp",
   "ArrowUp",
   "ArrowDown",
   "ArrowDown",
   "ArrowLeft",
   "ArrowRight",
   "ArrowLeft",
   "ArrowRight",
   "b",
   "a",
].map((key) => key.toLowerCase());
const KONAMI_CODE = KONAMI.join(" ");
// Pressed on their own for a capital B or A; they are not part of the code.
const MODIFIER_KEYS = new Set(["shift", "capslock"]);

/* The end of the page: the lantern scene, the end line, the email control
   with the social icons, and the legal lines. */
const Footer = () => {
   const [easterEgg, setEasterEgg] = useState(false);
   const [load, setLoad] = useState<LoadState<FooterSceneId>>(LOADING);
   const bodyRef = useRef<HTMLDivElement>(null);
   const emailRef = useRef<HTMLDivElement>(null);
   const underlineRef = useRef<HTMLSpanElement>(null);
   const sceneEmailRef = useRef<FooterSceneEmailEvents | undefined>(undefined);
   usePauseOffscreen(bodyRef, SECTION_MARGIN);
   const { isMobile } = useBreakpoint();
   const name = getName();
   const emailOption = getContactOptions().find((option) =>
      option.link.startsWith("mailto:"),
   );

   // The controls report to whichever scene is on stage at the time.
   const emailEvents = useMemo<FooterSceneEmailEvents>(
      () => ({
         holdStart: (ms) => sceneEmailRef.current?.holdStart?.(ms),
         holdCancel: () => sceneEmailRef.current?.holdCancel?.(),
         copied: (quick) => sceneEmailRef.current?.copied?.(quick),
         slide: (progress) => sceneEmailRef.current?.slide?.(progress),
         slideEnd: (sent) => sceneEmailRef.current?.slideEnd?.(sent),
      }),
      [],
   );

   // Matches the last ten keys rather than stepping an index, so a near miss
   // such as a third ArrowUp still completes, and B/A match in any case.
   useEffect(() => {
      let recent: string[] = [];
      const handleKey = (e: KeyboardEvent) => {
         // Autofill dispatches keydown without a key.
         const key = e.key?.toLowerCase();
         if (!key || MODIFIER_KEYS.has(key)) return;
         recent = [...recent, key].slice(-KONAMI.length);
         if (recent.join(" ") === KONAMI_CODE) {
            setEasterEgg(true);
            recent = [];
         }
      };
      globalThis.addEventListener("keydown", handleKey);
      return () => globalThis.removeEventListener("keydown", handleKey);
   }, []);

   return (
      <footer
         // On the Lantern layer (D-29, round 21): lantern.css styles the
         // switcher, the end line, the email control and the legal lines
         // under .lh-footer.
         className="footer lh-footer"
         data-footer-scene={SCENE}
         data-scene-ready={
            load.status === "ready" && load.data === SCENE ? "" : undefined
         }
      >
         <FooterStage
            scene={SCENE}
            onLoad={setLoad}
            emailRef={emailRef}
            underlineRef={underlineRef}
            sceneEmailRef={sceneEmailRef}
         />
         <div ref={bodyRef} className="footer-body">
            {/* AccentText's markup, plus the accent word's hand-drawn
                underline that a scene's landing draws (FooterStage). */}
            <p className="display-heading footer-end-line">
               {segments(COPY.end_line).map(({ at, text, accent }) =>
                  accent ? (
                     <em key={at} className="accent-serif footer-accent">
                        {text}
                        <span
                           ref={underlineRef}
                           className="footer-uline"
                           aria-hidden="true"
                        >
                           <svg viewBox="0 0 100 12" preserveAspectRatio="none">
                              <path d="M2 8.5C20 5 40 9.5 60 6.5S88 5.2 98 7.5" />
                           </svg>
                        </span>
                     </em>
                  ) : (
                     <span key={at}>{text}</span>
                  ),
               )}
            </p>
            <div className="footer-actions">
               {emailOption && (
                  <div ref={emailRef} className="footer-email">
                     {/* Phones slide to open the mail app; desktop holds to copy. */}
                     {isMobile ? (
                        <SlideToContact
                           href={emailOption.link}
                           events={emailEvents}
                        />
                     ) : (
                        <HoldToCopy
                           email={emailOption.value}
                           events={emailEvents}
                        />
                     )}
                  </div>
               )}
               <FooterSocial />
            </div>

            {easterEgg && (
               <motion.div
                  className="lh-plate lh-pill"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
               >
                  {COPY.easter_egg}
               </motion.div>
            )}

            <div className="footer-legal">
               <p>
                  {fillTemplate(COPY.copyright, { year: CURRENT_YEAR, name })}
               </p>
               <FooterCredit />
               {/* The motion switch, in the page's flow (A6, prelaunch review). */}
               <MotionPreferenceControl className="footer-motion" />
            </div>
         </div>
      </footer>
   );
};

export default Footer;
