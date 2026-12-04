import { createContext } from "react";

/* True inside a project cover held on its chosen still in Reduced
   (HeldScene): its loops render for real, so useFreezeAnimations can hold
   them at that point, and Trace keeps its loop instead of a still stroke. */
export const SceneHeldContext = createContext(false);
