import AvatarFace from "./AvatarFace";
import { AVATAR_SIZE, DISC_DIAMETER } from "./devAvatarData";

/** Portrait: the illustrated face (AvatarFace) follows the pointer inside a
    fixed stone porthole, its corners stepped like every plate (D-27). The
    face is drawn larger and sunk, so its shoulders always run off the
    porthole's lower edge, even as it leans. */
const FACE = Math.round(DISC_DIAMETER * 1.2);
const SINK = Math.round(DISC_DIAMETER * 0.16);
const AvatarMark = () => (
   <div
      className="lh-plate lh-disc"
      style={{
         position: "absolute",
         inset: (AVATAR_SIZE - DISC_DIAMETER) / 2,
         overflow: "hidden",
         cursor: "default",
         alignItems: "flex-end",
      }}
   >
      <div style={{ marginBottom: -SINK, flexShrink: 0 }}>
         <AvatarFace size={FACE} />
      </div>
   </div>
);

export default AvatarMark;
