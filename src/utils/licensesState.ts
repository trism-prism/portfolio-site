import { createStore } from "./createStore";

/* Open/closed flag for the Licenses window, opened from Settings. */

const licenses = createStore(false);

export const setLicensesOpen = (next: boolean) => licenses.set(next);

export const useLicensesOpen = licenses.useValue;
