import { lazy, Suspense, useState } from "react";
import ErrorBoundary from "@components/common/ErrorBoundary";
import { setLicensesOpen, useLicensesOpen } from "@utils/licensesState";

const LicensesModal = lazy(() => import("./LicensesModal"));

/* Truthy on purpose: a falsy fallback renders ErrorBoundary's full panel. */
const OMIT = <></>;

/* Always mounted and tiny: loads the Licenses window (and the two texts) the
   first time Settings opens it, then keeps it mounted so it can animate out. */
const LicensesHost = () => {
   const open = useLicensesOpen();
   const [loaded, setLoaded] = useState(false);
   if (open && !loaded) setLoaded(true);
   if (!loaded) return null;
   return (
      <ErrorBoundary fallback={OMIT}>
         <Suspense fallback={null}>
            <LicensesModal
               isOpen={open}
               onClose={() => setLicensesOpen(false)}
            />
         </Suspense>
      </ErrorBoundary>
   );
};

export default LicensesHost;
