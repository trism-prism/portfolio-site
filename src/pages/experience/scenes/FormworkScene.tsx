import { COLUMNS } from "@pages/projects/covers/kit/sceneTokens";
import type { TintProps } from "@pages/projects/covers/kit/sceneTokens";
import {
   AgentGatewayFront,
   AgentGatewayStage,
} from "@pages/projects/covers/scenes/AgentGatewayScene";
import { Shell } from "@pages/projects/covers/kit/primitives";

/*
 * Formwork's scene (PLAN-growth item 9): the kit cover AgentGatewayScene,
 * whose drawing is checked as a cover (cover-standard.test.ts, covers.cjs),
 * in the kit's Shell, which letterboxes the 16:10 stage in the card's
 * column, the phone strip and the window's banner. Same focus and texture
 * as the cover.
 */
const FormworkScene = ({ tint }: TintProps) => (
   <Shell
      tint={tint}
      focus="40% 45%"
      texture={COLUMNS}
      stage={<AgentGatewayStage tint={tint} />}
   >
      <AgentGatewayFront tint={tint} />
   </Shell>
);

export default FormworkScene;
