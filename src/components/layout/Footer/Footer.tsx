import { useState, useEffect, useRef } from "react";
import { motion } from "motion/react";
import usePauseOffscreen, { SECTION_MARGIN } from "@hooks/usePauseOffscreen";
import { getContactOptions } from "@data/contact";
import { getName } from "@data/personal";
import { getUiCopy } from "@data/ui";
import { fillTemplate } from "@utils/fillTemplate";
import { segments } from "@utils/accentSegments";
import { playUiChime } from "@utils/cityAmbience";
import FooterStage from "./FooterStage";
import FooterSocial from "./FooterSocial";
import CopyEmail from "./CopyEmail";
import "./footer.css";
import MotionPreferenceControl from "@components/ui/MotionPreferenceControl";
import useSectionNavigation from "@hooks/useSectionNavigation";

const COPY = getUiCopy().footer;
const COLOPHON = COPY.colophon;
const COLOPHON_ID = "footer-colophon";
const CURRENT_YEAR = new Date().getFullYear();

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

/** Typing in a field never spells the code. */
const isTyping = (target: EventTarget | null) =>
   target instanceof HTMLElement &&
   (target.isContentEditable ||
      /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

/* The end of the page: the lantern scene, the end line, the email control
   with the social icons, and the legal lines. */
const Footer = () => {
   const [easterEgg, setEasterEgg] = useState(false);
   const sigilRef = useRef<HTMLButtonElement>(null);
   const cardRef = useRef<HTMLDivElement>(null);
   // Opened by the Konami code: focus goes to the card, so it is announced
   // and Escape reaches it (the sigil keeps focus when it opens the card).
   const focusCardRef = useRef(false);
   const bodyRef = useRef<HTMLDivElement>(null);
   usePauseOffscreen(bodyRef, SECTION_MARGIN);
   const { navigateToSection } = useSectionNavigation();
   const name = getName();
   const emailOption = getContactOptions().find((option) =>
      option.link.startsWith("mailto:"),
   );

   // Matches the last ten keys rather than stepping an index, so a near miss
   // such as a third ArrowUp still completes, and B/A match in any case.
   useEffect(() => {
      let recent: string[] = [];
      const handleKey = (e: KeyboardEvent) => {
         // Autofill dispatches keydown without a key.
         const key = e.key?.toLowerCase();
         if (!key || MODIFIER_KEYS.has(key) || e.repeat || isTyping(e.target))
            return;
         recent = [...recent, key].slice(-KONAMI.length);
         if (recent.join(" ") === KONAMI_CODE) {
            focusCardRef.current = true;
            setEasterEgg(true);
            playUiChime("discover");
            recent = [];
         }
      };
      globalThis.addEventListener("keydown", handleKey);
      return () => globalThis.removeEventListener("keydown", handleKey);
   }, []);

   useEffect(() => {
      if (!easterEgg || !focusCardRef.current) return;
      focusCardRef.current = false;
      cardRef.current?.focus({ preventScroll: true });
   }, [easterEgg]);

   const closeColophon = () => {
      setEasterEgg(false);
      sigilRef.current?.focus({ preventScroll: true });
   };

   // Escape closes the card from the card or its sigil.
   useEffect(() => {
      if (!easterEgg) return;
      const onKey = (e: KeyboardEvent) => {
         if (e.key !== "Escape") return;
         const at = document.activeElement;
         if (at !== sigilRef.current && !cardRef.current?.contains(at)) return;
         setEasterEgg(false);
         sigilRef.current?.focus({ preventScroll: true });
      };
      globalThis.addEventListener("keydown", onKey);
      return () => globalThis.removeEventListener("keydown", onKey);
   }, [easterEgg]);

   return (
      <footer
         // On the Lantern layer (D-29, round 21): lantern.css styles the
         // end line, the email control and the legal lines under .lh-footer.
         className="footer lh-footer"
      >
         <FooterStage />
         <div ref={bodyRef} className="footer-body">
            {/* AccentText's markup. */}
            <p className="display-heading footer-end-line">
               {segments(COPY.end_line).map(({ at, text, accent }) =>
                  accent ? (
                     <em key={at} className="accent-serif footer-accent">
                        {text}
                     </em>
                  ) : (
                     <span key={at}>{text}</span>
                  ),
               )}
            </p>
            <div className="footer-actions">
               {emailOption && (
                  <div className="footer-email">
                     <CopyEmail
                        email={emailOption.value}
                        href={emailOption.link}
                        mailLabel={emailOption.title}
                     />
                  </div>
               )}
               <FooterSocial />
            </div>

            {easterEgg && (
               <motion.div
                  ref={cardRef}
                  id={COLOPHON_ID}
                  tabIndex={-1}
                  className="lh-plate footer-cloister-card"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  role="region"
                  aria-label={COLOPHON.title}
               >
                  <span className="footer-cloister-eyebrow">
                     {COLOPHON.title}
                  </span>
                  <p className="footer-cloister-lead">{COPY.easter_egg}</p>
                  <p className="footer-cloister-notes">{COLOPHON.notes}</p>
                  <button
                     type="button"
                     className="lh-card-link footer-cloister-close"
                     onClick={closeColophon}
                  >
                     {COLOPHON.dismiss}
                  </button>
               </motion.div>
            )}

            <div className="footer-legal">
               <p>
                  {fillTemplate(COPY.copyright, { year: CURRENT_YEAR, name })}
               </p>
               <button
                  ref={sigilRef}
                  type="button"
                  className="footer-cloister-sigil"
                  aria-expanded={easterEgg}
                  aria-controls={easterEgg ? COLOPHON_ID : undefined}
                  aria-label={COLOPHON.sigil}
                  title={COLOPHON.sigil_title}
                  onClick={() => {
                     const opening = !easterEgg;
                     setEasterEgg(opening);
                     if (opening) playUiChime("discover");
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
