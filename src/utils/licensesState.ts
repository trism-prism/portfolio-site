import { createStore } from "./createStore";

/* Open/closed flag for the Licenses window, opened from Settings. */

const licenses = createStore(false);
// The control focus returns to on close: the menu item that opened the
// window is gone by then (its menu closes first).
let returnTo: HTMLElement | null = null;

export const setLicensesOpen = (next: boolean, from?: HTMLElement | null) => {
   if (next) returnTo = from ?? null;
   licenses.set(next);
};

export const licensesReturnTarget = () => returnTo;

export const useLicensesOpen = licenses.useValue;
