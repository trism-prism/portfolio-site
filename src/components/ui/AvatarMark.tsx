import AvatarFace from "./AvatarFace";
import { AVATAR_SIZE, DISC_DIAMETER } from "./devAvatarData";

/** Portrait: the picture (AvatarFace) leans with the pointer inside a fixed
    stone porthole, its corners stepped like every plate (D-27). The picture
    is drawn a little larger than its window, so its edges never show. */
const FACE = Math.round(DISC_DIAMETER * 1.1);
const AvatarMark = () => (
   <div
      className="lh-plate lh-disc"
      style={{
         position: "absolute",
         inset: (AVATAR_SIZE - DISC_DIAMETER) / 2,
         overflow: "hidden",
         cursor: "default",
      }}
   >
      <div className="lh-disc-view">
         <AvatarFace size={FACE} />
      </div>
   </div>
);

export default AvatarMark;
