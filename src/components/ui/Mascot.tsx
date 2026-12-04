import { useEffect, useRef } from "react";
import { createPerchPlayer } from "@components/mascot/perchPlayer";
import {
   isPerch,
   PLACE_SHEETS,
   perchOffset,
   type PerchId,
} from "@components/mascot/places";
import { PAD } from "@components/mascot/spell";
import type { ContentSectionId } from "@/constants/sections";
import useMotionPreference from "@hooks/useMotionPreference";
import { registerPlace, useShownPlace } from "@utils/mascotState";

/* The companion at a section's heading (spec 3.2): every section has a host
   on its ledge, and the figure is drawn there only while the companion is
   (utils/mascotState), so there is exactly one. Decorative, so hidden from
   assistive technology. */

const Perch = ({ id }: { id: PerchId }) => {
   const boxRef = useRef<HTMLDivElement>(null);
   const canvasRef = useRef<HTMLCanvasElement>(null);
   const playerRef = useRef<ReturnType<typeof createPerchPlayer> | null>(null);
   const present = useShownPlace() === id;
   const { reducedMotion } = useMotionPreference();
   const { frameWidth, frameHeight } = PLACE_SHEETS[id];
   const { left, top } = perchOffset(id);

   useEffect(() => {
      const box = boxRef.current;
      const canvas = canvasRef.current;
      if (!box || !canvas) return;
      const player = createPerchPlayer(id, box, canvas);
      playerRef.current = player;
      const unregister = registerPlace(id, player.inView);
      return () => {
         unregister();
         player.destroy();
         playerRef.current = null;
      };
   }, [id]);

   useEffect(() => {
      playerRef.current?.setReduced(reducedMotion);
      playerRef.current?.setPresent(present, reducedMotion);
   }, [present, reducedMotion]);

   return (
      <div className="mascot-perch" aria-hidden="true">
         <div
            ref={boxRef}
            className="mascot-frame"
            style={{ left, top, width: frameWidth, height: frameHeight }}
         />
         <canvas
            ref={canvasRef}
            className="mascot-canvas"
            style={{ left: left - PAD.l, top: top - PAD.t }}
         />
      </div>
   );
};

const Mascot = ({ sectionId }: { sectionId: ContentSectionId }) =>
   isPerch(sectionId) ? <Perch id={sectionId} /> : null;

export default Mascot;
