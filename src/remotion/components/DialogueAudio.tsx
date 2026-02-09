import { Audio, Sequence } from "remotion";
import type { DialogueClip } from "@/lib/pipeline/types";

export const DialogueAudio: React.FC<{ clips: DialogueClip[] }> = ({
  clips,
}) => {
  let offset = 0;
  return (
    <>
      {clips.map((clip, i) => {
        const from = offset;
        offset += clip.durationInFrames;
        return (
          <Sequence
            from={from}
            durationInFrames={clip.durationInFrames}
            key={i}
          >
            <Audio src={clip.audioUrl} />
          </Sequence>
        );
      })}
    </>
  );
};
