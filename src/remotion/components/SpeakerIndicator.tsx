import { Sequence, useCurrentFrame, interpolate } from "remotion";
import type { DialogueClip } from "@/lib/pipeline/types";
import { DEFAULT_VOICES } from "@/lib/pipeline/types";

const SpeakerBadge: React.FC<{
  clip: DialogueClip;
  durationInFrames: number;
}> = ({ clip, durationInFrames }) => {
  const frame = useCurrentFrame();
  const config = DEFAULT_VOICES[clip.role];
  const speakerColor = clip.speakerColor ?? config.color;
  const speakerLabel = clip.speakerLabel ?? config.label;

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
        bottom: 12,
        left: 18,
        right: 18,
        padding: "12px 14px",
        background: "linear-gradient(rgba(8,12,24,0.76), rgba(8,12,24,0.92))",
        border: "1px solid rgba(255,255,255,0.16)",
        borderRadius: 14,
        boxShadow: "0 10px 24px rgba(0,0,0,0.22)",
        opacity: Math.min(opacity, fadeOut),
        display: "flex",
        flexDirection: "column",
        gap: 7,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            backgroundColor: speakerColor,
          }}
        />
        <span
          style={{
            color: speakerColor,
            fontSize: 15,
            fontWeight: 700,
            letterSpacing: 0.2,
            fontFamily: "'Noto Sans', system-ui, sans-serif",
          }}
        >
          {speakerLabel}
        </span>
      </div>
      <p
        style={{
          color: "white",
          fontSize: 22,
          fontFamily: "'Noto Sans', system-ui, sans-serif",
          margin: 0,
          lineHeight: 1.35,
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
