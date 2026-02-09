import { Series } from "remotion";
import type { ProcessedScene } from "@/lib/pipeline/types";
import { Background } from "./components/Background";
import { DialogueAudio } from "./components/DialogueAudio";
import { SpeakerIndicator } from "./components/SpeakerIndicator";
import { SceneRenderer } from "./SceneRenderer";

export interface LessonVideoProps {
  scenes: ProcessedScene[];
}

export const LessonVideo: React.FC<LessonVideoProps> = ({ scenes }) => {
  return (
    <Series>
      {scenes.map((scene, i) => (
        <Series.Sequence durationInFrames={scene.durationInFrames} key={i}>
          <Background type={scene.type}>
            {/* Visual content */}
            <SceneRenderer scene={scene} />

            {/* Speaker indicator with subtitle */}
            <SpeakerIndicator clips={scene.dialogueClips} />
          </Background>

          {/* Audio — sequenced dialogue clips */}
          <DialogueAudio clips={scene.dialogueClips} />
        </Series.Sequence>
      ))}
    </Series>
  );
};
