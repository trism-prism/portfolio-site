import type { ProfessionalExperience } from "@/types";
import useBreakpoint from "@hooks/useBreakpoint";
import useFocusTrap from "@hooks/useFocusTrap";
import useScrollLock from "@hooks/useScrollLock";
import useEscapeClose from "@hooks/useEscapeClose";
import useHeldWhileClosing from "@hooks/useHeldWhileClosing";
import ModalShell from "@components/ui/ModalShell";
import { MAX_WIDTH_WIDE } from "@/constants/theme";
import ModalHeader from "./ModalHeader";
import ModalContent from "./ModalContent";

interface Props {
   experience: ProfessionalExperience | null;
   onClose: () => void;
}

const ExperienceModal = ({ experience, onClose }: Props) => {
   // Shown through the exit, so the window never empties as it closes.
   const shown = useHeldWhileClosing(experience);
   const { isMobile } = useBreakpoint();
   const dialogRef = useFocusTrap<HTMLDivElement>(experience !== null);
   useScrollLock(experience !== null);

   useEscapeClose(!!experience, onClose);

   return (
      <ModalShell
         isOpen={Boolean(experience)}
         onClose={onClose}
         dialogRef={dialogRef}
         isMobile={isMobile}
         titleId="experience-modal-title"
         // Wide enough for two engagements side by side (ModalContent).
         // One engagement reads as the project window does: 720 px with its
         // scene across the top; two engagements keep the wide two-across
         // dialog (B4, prelaunch review).
         maxWidth={
            (shown?.projects?.length ?? 0) > 1 ? MAX_WIDTH_WIDE : undefined
         }
      >
         {shown && (
            <>
               <ModalHeader
                  experience={shown}
                  onClose={onClose}
                  isMobile={isMobile}
               />
               <ModalContent experience={shown} isMobile={isMobile} />
            </>
         )}
      </ModalShell>
   );
};

export default ExperienceModal;
