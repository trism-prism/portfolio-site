import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// opsz builds: the optical-size axis gives big headlines the display cut
// instead of a scaled-up text cut (font-optical-sizing is on in index.css).
import "@fontsource-variable/inter/opsz.css";
import "@fontsource-variable/geist-mono";
import "@fontsource-variable/bricolage-grotesque/opsz.css";
// Accent face: one italic serif word per headline (.accent-serif) only.
import "@fontsource/instrument-serif/latin-400-italic.css";
// Signature face: intro splash, the hero name and the footer wordmark only.
import "@fontsource/yellowtail/latin-400.css";
// Display face (style spec D-18): the hero name lockup. The latin subset
// carries the dotless i the lockup hangs its lantern over (D-20).
import "@fontsource/young-serif/latin-400.css";
// Lantern Hours chrome (D-18, D-27, D-28): Atkinson Hyperlegible Next for
// reading text, JetBrains Mono for data. Applied by the Lantern layer
// (styles/lantern.css), first on the hero and the nav.
import "@fontsource-variable/atkinson-hyperlegible-next/wght.css";
import "@fontsource-variable/jetbrains-mono/wght.css";
import App from "./App";
import "./index.css";

const rootElement = document.getElementById("root");
if (!rootElement) {
   throw new Error("Root element #root not found. Check index.html.");
}

createRoot(rootElement).render(
   <StrictMode>
      <App />
   </StrictMode>,
);
