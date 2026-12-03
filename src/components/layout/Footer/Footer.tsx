import { useState, useEffect, useMemo, useRef } from "react";
import { motion } from "motion/react";
import usePauseOffscreen, { SECTION_MARGIN } from "@hooks/usePauseOffscreen";
import { LOADING, type LoadState } from "@/types/loadState";
import { getContactOptions } from "@data/contact";
import { getName } from "@data/personal";
import { getUiCopy } from "@data/ui";
import { fillTemplate } from "@utils/fillTemplate";
import { segments } from "@utils/accentSegments";
import { playUiChime } from "@utils/cityAmbience";
import FooterStage from "./FooterStage";
import FooterSocial from "./FooterSocial";
import CopyEmail from "./CopyEmail";
import {
   FOOTER_SCENE_IDS,
   type FooterSceneEmailEvents,
   type FooterSceneId,
} from "./scenes/types";
import "./footer.css";
import MotionPreferenceControl from "@components/ui/MotionPreferenceControl";
import useSectionNavigation from "@hooks/useSectionNavigation";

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
   const { navigateToSection } = useSectionNavigation();
   const name = getName();
   const emailOption = getContactOptions().find((option) =>
      option.link.startsWith("mailto:"),
   );

   // The controls report to whichever scene is on stage at the time.
   const emailEvents = useMemo<FooterSceneEmailEvents>(
      () => ({
         copied: (quick) => sceneEmailRef.current?.copied?.(quick),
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
            playUiChime("discover");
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
                     <CopyEmail
                        email={emailOption.value}
                        href={emailOption.link}
                        mailLabel={emailOption.title}
                        events={emailEvents}
                     />
                  </div>
               )}
               <FooterSocial />
            </div>

            {easterEgg && (
               <motion.div
                  className="lh-plate footer-cloister-card"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  role="region"
                  aria-label="Behind the walls"
               >
                  <span className="footer-cloister-eyebrow">
                     Behind the Walls
                  </span>
                  <p className="footer-cloister-lead">{COPY.easter_egg}</p>
                  <p className="footer-cloister-notes">
                     Custom 2D pixel masonry, animated SVG diagrams, Web Audio
                     rain resonance, and custom character sheets running on
                     React 19.
                  </p>
                  <button
                     type="button"
                     className="lh-card-link footer-cloister-close"
                     onClick={() => setEasterEgg(false)}
                  >
                     Dismiss
                  </button>
               </motion.div>
            )}

            <div className="footer-legal">
               <p>
                  {fillTemplate(COPY.copyright, { year: CURRENT_YEAR, name })}
               </p>
               <button
                  type="button"
                  className="footer-cloister-sigil"
                  aria-expanded={easterEgg}
                  aria-label="Inspect carved cloister stone"
                  title="Carved cloister stone"
                  onClick={() => {
                     setEasterEgg((open) => {
                        if (!open) playUiChime("discover");
                        return !open;
                     });
                  }}
               >
                  <span aria-hidden="true" className="footer-cloister-glyph" />
               </button>
            </div>
            {/* The utility bar (spec 5.4, 10): the motion switch and Back to
                top live here, so no corner control covers the page. */}
            <div className="footer-utility">
               <MotionPreferenceControl />
               <button
                  type="button"
                  className="lh-plate lh-chip"
                  onClick={() => navigateToSection("hero")}
               >
                  {COPY.back_to_top}
               </button>
            </div>
         </div>
      </footer>
   );
};

export default Footer;
