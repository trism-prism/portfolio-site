import { useLayoutEffect, useRef, useState } from "react";
import { Copy, Mail } from "lucide-react";
import { getUiCopy } from "@data/ui";
import useCopyFeedback from "@hooks/useCopyFeedback";
import { fillTemplate } from "@utils/fillTemplate";
import type { FooterSceneEmailEvents } from "./scenes/types";

const COPY = getUiCopy().footer;

interface CopyEmailProps {
   email: string;
   href: string;
   /** The mail link's name: the contact option's own title ("Email"). */
   mailLabel: string;
   events: FooterSceneEmailEvents;
}

/* The footer's email action (spec 6, 10): one primary plate that copies the
   address on a click or tap, and a small mail plate beside it that opens the
   mail app. The plate keeps its resting width while "Copied. Talk soon."
   shows, so the icons beside it never move. If the clipboard refuses, the
   click opens the mail app instead. */
const CopyEmail = ({ email, href, mailLabel, events }: CopyEmailProps) => {
   const buttonRef = useRef<HTMLButtonElement>(null);
   const [minWidth, setMinWidth] = useState<number>();
   const feedback = useCopyFeedback(2200);
   const copied = feedback.state === "copied";

   // Measured once at rest: the copied label never widens or narrows it.
   useLayoutEffect(() => {
      const button = buttonRef.current;
      if (button && !minWidth) setMinWidth(button.offsetWidth);
   }, [minWidth]);

   const onCopy = async () => {
      const result = await feedback.copy(email);
      if (result === "copied") events.copied?.(true);
      else globalThis.location.href = href;
   };

   return (
      <>
         <button
            ref={buttonRef}
            type="button"
            className="lh-prism lh-btn footer-copy"
            data-copy-state={feedback.state}
            style={{ minWidth }}
            onClick={onCopy}
         >
            <Copy size={16} aria-hidden="true" />
            <span aria-live="polite">
               {copied ? COPY.copied : fillTemplate(COPY.copy_email, { email })}
            </span>
         </button>
         <a href={href} className="lh-plate lh-icon" aria-label={mailLabel}>
            <Mail size={16} aria-hidden="true" />
         </a>
      </>
   );
};

export default CopyEmail;
