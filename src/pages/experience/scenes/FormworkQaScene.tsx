import { GRID } from "@pages/projects/covers/kit/sceneTokens";
import type { TintProps } from "@pages/projects/covers/kit/sceneTokens";
import {
   QaRunFront,
   QaRunStage,
} from "@pages/projects/covers/scenes/QaRunScene";
import { Frame } from "./SceneFrame";

/*
 * Formwork's QA scene, the alternative to FormworkScene (data/experience.json
 * picks one by its `scene` key): the kit cover QaRunScene in the Experience
 * frame, with the same focus and texture as the cover's Shell.
 */
const FormworkQaScene = ({ tint }: TintProps) => (
   <Frame
      tint={tint}
      focus="50% 50%"
      texture={GRID}
      stage={<QaRunStage tint={tint} />}
   >
      <QaRunFront tint={tint} />
   </Frame>
);

export default FormworkQaScene;
