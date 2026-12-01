import {
   lazy,
   Suspense,
   useEffect,
   useRef,
   useState,
   type ComponentType,
   type CSSProperties,
} from "react";
import { createRoot } from "react-dom/client";
import { MotionPreferenceProvider } from "@hooks/MotionPreferenceProvider";
import useFreezeAnimations from "@hooks/useFreezeAnimations";
import { listProjectCovers } from "@pages/projects/covers/coverRegistry";
import HeldScene from "@pages/projects/covers/kit/HeldScene";
import { BASE_GRADIENT } from "@pages/projects/covers/kit/sceneTokens";
import useMotionPreference from "@hooks/useMotionPreference";
import { enableLabClock, setLabTime } from "@utils/sceneClock";
import type { ServiceKey } from "@/types";
import ServiceAnimation from "@pages/services/ServiceAnimation";
import {
   ART_COLUMN,
   ART_COLUMN_WIDE,
   SCENE_SIGNAL,
   isWideArt,
} from "@pages/services/servicesConstants";
import "@fontsource-variable/geist-mono";
import "../index.css";

/*
 * The cover lab (dev only: lab/covers.html is never part of the build).
 * Draws one cover in a card-sized slot, exactly as ProjectCover frames it,
 * so tools/review/covers.cjs can hold it at fixed loop times and measure it
 * (docs/redesign/covers/README.md).
 *
 *   /lab/covers.html?cover=project-49&tint=%23f0a43a&width=360
 *       a project's cover, through the registry
 *   /lab/covers.html?ref=GateScene&variant=git
 *       any scene file by name, registered or not (upstream's reference
 *       scenes stay drawable after their projects are cut, K-16)
 *   /lab/covers.html?service=full-stack
 *       a focus-area scene (services.json key), in its card's art column at
 *       the desktop scale, on the scene's lilac signal
 *   /lab/covers.html?list          every registered cover, as JSON in #list
 *
 * &clock=lab holds every loop on the lab clock: window.__labRemount() starts
 * the scene again at t = 0 and window.__labSeek(ms) moves every loop to ms
 * (Motion's loops through the scene driver, Web Animations through their
 * currentTime, then written into the elements' styles) and resolves once the
 * frame is drawn. A seek is final: remount before the next one.
 * window.__labStep(ms) moves every loop to ms the same way but keeps the
 * animations, paused, so a loop can be stepped frame by frame.
 *
 * Reduced: set localStorage portfolio-motion-preference to "reduced" before
 * loading; the slot holds a registered cover on its still, and anything else
 * at time 0, as ProjectCover does.
 */

const params = new URLSearchParams(location.search);
const LAB_CLOCK = params.get("clock") === "lab";
if (LAB_CLOCK) enableLabClock();
const COVERS = listProjectCovers();
type SceneProps = { tint: string; variant?: string };
const SCENE_FILES = import.meta.glob<{ default: ComponentType<SceneProps> }>([
   "/src/pages/projects/covers/*Scene.tsx",
   "/src/pages/projects/covers/scenes/*Scene.tsx",
   "/src/pages/projects/covers/reference/*Scene.tsx",
]);
const sceneFile = (name: string) => {
   const key = Object.keys(SCENE_FILES).find((k) => k.endsWith(`/${name}.tsx`));
   return key ? lazy(SCENE_FILES[key]) : null;
};
const FILL: CSSProperties = { position: "absolute", inset: 0 };

/* A focus-area scene in its card's art column, at the desktop scale; the
   column's dot lattice and prism light are left out so the scene reads
   alone. The id and data attribute match a cover slot's, so clip.cjs and
   covers.cjs find it the same way. */
const ServiceSlot = ({ serviceKey }: { serviceKey: ServiceKey }) => (
   <div
      id="slot"
      style={{
         position: "relative",
         overflow: "hidden",
         width: isWideArt(serviceKey) ? ART_COLUMN_WIDE : ART_COLUMN,
         height: 230,
         display: "flex",
         alignItems: "center",
         justifyContent: "center",
         background: "#0d121c",
      }}
   >
      {/* fills the column, as the card's art column does: ServiceAnimation
          fits its scale to its parent's width */}
      <div
         data-cover-scene=""
         style={{ width: "100%", display: "flex", justifyContent: "center" }}
      >
         <ServiceAnimation serviceKey={serviceKey} color={SCENE_SIGNAL} />
      </div>
   </div>
);

export const Slot = ({
   slug,
   refName,
   refVariant,
   tint,
   width,
   service,
}: {
   service: ServiceKey | null;
   slug: string;
   refName: string | null;
   refVariant?: string;
   tint: string;
   width: number;
}) => {
   const ref = useRef<HTMLDivElement>(null);
   const [mount, setMount] = useState(0);
   const { reducedMotion } = useMotionPreference();
   const registered = COVERS.find((c) => c.slug === slug);
   const still = refName ? undefined : registered?.still;
   useFreezeAnimations(ref, still);
   /* covers.cjs remounts the scene at a paused fake time, so every loop
      starts together at t = 0 */
   useEffect(() => {
      const lab = window as Window & {
         __labRemount?: () => void;
         __labSeek?: (ms: number) => Promise<void>;
         __labStep?: (ms: number) => Promise<void>;
      };
      lab.__labRemount = () => {
         setLabTime(0);
         setMount((n) => n + 1);
      };
      lab.__labSeek = (ms) => {
         setLabTime(ms);
         /* each value is written into the element and the animation
            dropped, so the compositor draws a still frame the same way
            every time; __labRemount starts the loops again */
         for (const a of document.getAnimations()) {
            a.pause();
            a.currentTime = ms;
            if (a.effect instanceof KeyframeEffect && a.effect.target) {
               try {
                  a.commitStyles();
               } catch {
                  /* a target outside the render tree keeps its paused frame */
               }
               a.cancel();
            }
         }
         /* Motion writes the new values on its next frame */
         return new Promise((done) =>
            requestAnimationFrame(() => requestAnimationFrame(() => done())),
         );
      };
      /* a step keeps every animation, paused at `ms`, so the next step can
         move it again: tools/review/clip.cjs steps a loop frame by frame */
      lab.__labStep = (ms) => {
         setLabTime(ms);
         for (const a of document.getAnimations()) {
            a.pause();
            a.currentTime = ms;
         }
         return new Promise((done) =>
            requestAnimationFrame(() => requestAnimationFrame(() => done())),
         );
      };
   }, []);
   const [byName] = useState(() => (refName ? sceneFile(refName) : null));
   if (service) return <ServiceSlot key={mount} serviceKey={service} />;
   const cover = byName ? { Scene: byName, variant: refVariant } : registered;
   if (!cover) return <p id="error">No cover for {refName ?? slug}.</p>;
   return (
      <div
         ref={ref}
         id="slot"
         style={{
            position: "relative",
            overflow: "hidden",
            width,
            aspectRatio: "16 / 10",
            background: "#0c1216",
         }}
      >
         <div
            data-cover-scene=""
            data-scene-held={
               reducedMotion && still !== undefined ? "" : undefined
            }
            aria-hidden="true"
            style={FILL}
         >
            <Suspense
               fallback={<div style={{ ...FILL, background: BASE_GRADIENT }} />}
            >
               <HeldScene still={still}>
                  <cover.Scene
                     key={mount}
                     tint={tint}
                     variant={cover.variant}
                  />
               </HeldScene>
            </Suspense>
         </div>
         <div
            aria-hidden="true"
            style={{
               ...FILL,
               background:
                  "linear-gradient(180deg, transparent 72%, rgb(14 20 23 / 0.85) 100%)",
               pointerEvents: "none",
            }}
         />
      </div>
   );
};

const root = document.getElementById("lab");
if (root && params.has("list")) {
   root.innerHTML = "";
   const pre = document.createElement("pre");
   pre.id = "list";
   pre.textContent = JSON.stringify(
      COVERS.map(({ slug, variant }) => ({ slug, variant })),
   );
   root.appendChild(pre);
} else if (root) {
   createRoot(root).render(
      <MotionPreferenceProvider>
         <Slot
            slug={params.get("cover") ?? ""}
            refName={params.get("ref")}
            refVariant={params.get("variant") ?? undefined}
            tint={params.get("tint") ?? "#f0a43a"}
            width={Number(params.get("width") ?? 360)}
            service={(params.get("service") as ServiceKey | null) ?? null}
         />
      </MotionPreferenceProvider>,
   );
}
