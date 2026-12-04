import { GRID } from "@pages/projects/covers/kit/sceneTokens";
import type { TintProps } from "@pages/projects/covers/kit/sceneTokens";
import {
   QaRunFront,
   QaRunStage,
} from "@pages/projects/covers/scenes/QaRunScene";
import { Shell } from "@pages/projects/covers/kit/primitives";

/*
 * Formwork's QA scene, the alternative to FormworkScene (data/experience.json
 * picks one by its `scene` key): the kit cover QaRunScene in the kit's
 * Shell, with the same focus and texture as the cover.
 */
const FormworkQaScene = ({ tint }: TintProps) => (
   <Shell
      tint={tint}
      focus="50% 50%"
      texture={GRID}
      stage={<QaRunStage tint={tint} />}
   >
      <QaRunFront tint={tint} />
   </Shell>
);

export default FormworkQaScene;
