import { useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { Scale } from "lucide-react";
import ModalShell from "@components/ui/ModalShell";
import { ModalTitleHeader } from "@components/ui/ModalHeaderShell";
import useBreakpoint from "@hooks/useBreakpoint";
import useFocusTrap from "@hooks/useFocusTrap";
import useScrollLock from "@hooks/useScrollLock";
import useEscapeClose from "@hooks/useEscapeClose";
import { getUiCopy } from "@data/ui";
import { licensesReturnTarget } from "@utils/licensesState";
import licenseText from "../../../../LICENSE?raw";
import noticeText from "../../../../NOTICE.md?raw";

const COPY = getUiCopy().licenses;
type Tab = "license" | "notice";
const TABS: Tab[] = ["license", "notice"];
const TEXT: Record<Tab, string> = { license: licenseText, notice: noticeText };

/**
 * The site's licences (Tristan, 2026-12-01), from Settings: the GPL-3.0 text
 * (LICENSE) and the notice for the code the site builds on (NOTICE.md), one
 * tab each, as plain text. This chunk loads only when the window first
 * opens, so neither text weighs on the page.
 */
const LicensesModal = ({
   isOpen,
   onClose,
}: {
   isOpen: boolean;
   onClose: () => void;
}) => {
   const { isMobile } = useBreakpoint();
   const dialogRef = useFocusTrap<HTMLDivElement>(isOpen, licensesReturnTarget);
   useScrollLock(isOpen);
   const [tab, setTab] = useState<Tab>("license");

   // The tabs pattern: Left and Right (wrapping), Home and End pick and
   // focus a tab.
   const onTabKey = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
      const at = TABS.indexOf(tab);
      const to = {
         ArrowLeft: (at - 1 + TABS.length) % TABS.length,
         ArrowRight: (at + 1) % TABS.length,
         Home: 0,
         End: TABS.length - 1,
      }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      setTab(TABS[to]);
      document.getElementById(`licenses-tab-${TABS[to]}`)?.focus();
   };

   useEscapeClose(isOpen, onClose);

   return (
      <ModalShell
         isOpen={isOpen}
         onClose={onClose}
         dialogRef={dialogRef}
         isMobile={isMobile}
         titleId="licenses-title"
      >
         <ModalTitleHeader
            isMobile={isMobile}
            onClose={onClose}
            closeLabel={COPY.close}
            icon={Scale}
            titleId="licenses-title"
            title={COPY.title}
         />
         <div className="lh-licenses">
            <div className="lh-licenses-tabs" role="tablist">
               {TABS.map((id) => (
                  <button
                     key={id}
                     type="button"
                     role="tab"
                     id={`licenses-tab-${id}`}
                     aria-selected={tab === id}
                     aria-controls="licenses-panel"
                     // One stop in the tab order; the arrows move between.
                     tabIndex={tab === id ? 0 : -1}
                     className="lh-plate lh-chip lh-filter"
                     onClick={() => setTab(id)}
                     onKeyDown={onTabKey}
                  >
                     {COPY.tabs[id]}
                  </button>
               ))}
            </div>
            <pre
               id="licenses-panel"
               role="tabpanel"
               aria-labelledby={`licenses-tab-${tab}`}
               className="lh-licenses-text"
               tabIndex={0}
            >
               {TEXT[tab]}
            </pre>
         </div>
      </ModalShell>
   );
};

export default LicensesModal;
