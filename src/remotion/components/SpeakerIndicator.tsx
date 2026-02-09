import { Sequence, useCurrentFrame, interpolate } from "remotion";
import type { DialogueClip } from "@/lib/pipeline/types";
import { DEFAULT_VOICES } from "@/lib/pipeline/types";

const SpeakerBadge: React.FC<{
  clip: DialogueClip;
  durationInFrames: number;
}> = ({ clip, durationInFrames }) => {
  const frame = useCurrentFrame();
  const config = DEFAULT_VOICES[clip.role];

  const opacity = interpolate(frame, [0, 8], [0, 1], {
    extrapolateRight: "clamp",
  });

  // Fade out near end
  const fadeOut = interpolate(
    frame,
    [durationInFrames - 8, durationInFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <div
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        padding: "16px 24px",
        background: "linear-gradient(transparent, rgba(0,0,0,0.85))",
        opacity: Math.min(opacity, fadeOut),
        display: "flex",
        flexDirection: "column",
        gap: 6,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            backgroundColor: config.color,
          }}
        />
        <span
          style={{
            color: config.color,
            fontSize: 14,
            fontWeight: 600,
            fontFamily: "system-ui, sans-serif",
          }}
        >
          {config.label}
        </span>
      </div>
      <p
        style={{
          color: "white",
          fontSize: 20,
          fontFamily: "'Noto Sans', system-ui, sans-serif",
          margin: 0,
          lineHeight: 1.4,
        }}
      >
        {clip.translatedText}
      </p>
    </div>
  );
};

export const SpeakerIndicator: React.FC<{ clips: DialogueClip[] }> = ({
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
            <SpeakerBadge clip={clip} durationInFrames={clip.durationInFrames} />
          </Sequence>
        );
      })}
    </>
  );
};
