import { useState } from "react";

/**
 * The last non-null value: a window keeps showing what it showed while its
 * exit plays (spec 5.2: no snap-out), instead of emptying as it closes.
 */
const useHeldWhileClosing = <T>(value: T | null): T | null => {
   const [held, setHeld] = useState<T | null>(value);
   if (value !== null && value !== held) setHeld(value);
   return value ?? held;
};

export default useHeldWhileClosing;
