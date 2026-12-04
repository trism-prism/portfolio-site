import { Shell } from "./primitives";
import { DOTS } from "./sceneTokens";

/* The stand-in cover (content work, 2026-11-25): the kit's ground alone, in the
   project's category tint, with no drawing, label or loop. A real project shows
   it until its own cover lands (PLAN-growth §6 item 3); pnpm check:public lists
   every project still on it. It lives in the kit because it's part of the
   ground every cover shares, not a cover of its own. */
const StandIn = ({ tint }: { tint: string }) => (
   <Shell tint={tint} focus="72% 40%" texture={DOTS} stage={null} />
);

export default StandIn;
