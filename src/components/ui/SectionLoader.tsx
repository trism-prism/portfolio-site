import { getUiCopy } from "@data/copyShell";
import { fillTemplate } from "@utils/fillTemplate";

interface SectionLoaderProps {
   label: string;
   loading: boolean;
}

/* On the Lantern layer (D-29, small pieces): the section's name in
   sentence-case mono (T-1) over square stone bars, held still (no pulse,
   M-4). lantern.css draws them (.lh-loader). */
const SectionLoader = ({ label, loading }: SectionLoaderProps) => {
   // <output> carries the status role natively; a placeholder that is not
   // loading yet stays a plain box, as before.
   const Frame = loading ? "output" : "div";
   return (
      <Frame
         className="mx-auto flex min-h-[calc(var(--stable-h,100vh)*0.6)] max-w-3xl flex-col justify-center px-6 py-16"
         aria-label={
            loading
               ? fillTemplate(getUiCopy().section.loading, { label })
               : undefined
         }
      >
         <div aria-hidden="true" className="lh-loader">
            <p className="lh-loader-label">{label}</p>
            <div className="lh-loader-title mt-4 mb-8 h-8 w-48" />
            <div className="space-y-3">
               <div className="lh-loader-line h-3" />
               <div className="lh-loader-line h-3 w-5/6" />
               <div className="lh-loader-line h-3 w-2/3" />
            </div>
         </div>
      </Frame>
   );
};

export default SectionLoader;
