/**
 * The site's ground (Lantern Hours, D-27): the night slate, and upstream's
 * faint dot lattice (kept until the cleanup pass, S-5). The blue glows and
 * the sweeping light beams are gone: the chrome has no glow (C-2), and the
 * only light on the page is the lantern's. A real site background is a
 * later piece of work (Tristan, 2026-11-23).
 *
 * Fixed, behind everything, pointer-events none, static.
 */
const AmbientBackground = () => (
   <div
      aria-hidden="true"
      style={{
         position: "fixed",
         inset: 0,
         zIndex: -1,
         overflow: "hidden",
         pointerEvents: "none",
         background: "var(--lh-bg)",
      }}
   >
      <div
         style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
               "radial-gradient(circle, rgb(143 152 170 / 0.16) 1px, transparent 1.4px)",
            backgroundSize: "24px 24px",
            maskImage:
               "radial-gradient(ellipse 90% 70% at 50% 30%, black 20%, transparent 80%)",
            WebkitMaskImage:
               "radial-gradient(ellipse 90% 70% at 50% 30%, black 20%, transparent 80%)",
         }}
      />
   </div>
);

export default AmbientBackground;
