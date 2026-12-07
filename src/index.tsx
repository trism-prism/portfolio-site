import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// Monospace for SVG covers and CanvasLabel metrics.
import "@fontsource-variable/geist-mono";
// Display face (style spec D-18): the hero name lockup and headings. The latin
// subset carries the dotless i the lockup hangs its lantern over (D-20).
import "@fontsource/young-serif/latin-400.css";
// Lantern Hours chrome (D-18, D-27, D-28): Atkinson Hyperlegible Next for
// reading text, JetBrains Mono for UI data.
import "@fontsource-variable/atkinson-hyperlegible-next/wght.css";
import "@fontsource-variable/jetbrains-mono/wght.css";
import App from "./App";
import "./index.css";
import { trackStableHeight } from "@utils/stableViewport";
import { markWorldScroll } from "@utils/worldScroll";

// The stable screen height as --stable-h, and how the world follows the
// scroll, before the first paint.
trackStableHeight();
markWorldScroll();

const rootElement = document.getElementById("root");
if (!rootElement) {
   throw new Error("Root element #root not found. Check index.html.");
}

createRoot(rootElement).render(
   <StrictMode>
      <App />
   </StrictMode>,
);
