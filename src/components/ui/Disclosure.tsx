import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

interface DisclosureProps {
   label: ReactNode;
   accentColor: string;
   defaultOpen?: boolean;
   children: ReactNode;
}

/** Native disclosure keeps keyboard behavior and open state without JS
    animation state. On the Lantern layer: a stone toggle edged in the light
    (D-28, .lh-disclosure). */
const Disclosure = ({
   label,
   accentColor,
   defaultOpen = false,
   children,
}: DisclosureProps) => {
   const detailsRef = useRef<HTMLDetailsElement>(null);
   useEffect(() => {
      if (defaultOpen && detailsRef.current) detailsRef.current.open = true;
   }, [defaultOpen]);

   return (
      <details
         ref={detailsRef}
         className="disclosure lh-disclosure"
         style={{ "--disclosure-accent": accentColor } as CSSProperties}
      >
         <summary>
            <span className="disclosure-label">{label}</span>
            <ChevronDown
               size={16}
               className="disclosure-chevron"
               aria-hidden="true"
            />
         </summary>
         <div className="disclosure-content">{children}</div>
      </details>
   );
};

export default Disclosure;
