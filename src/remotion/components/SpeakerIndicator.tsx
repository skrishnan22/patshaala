import { Sequence, useCurrentFrame, interpolate } from "remotion";
import type { DialogueClip } from "@/lib/pipeline/types";
import { DEFAULT_VOICES } from "@/lib/pipeline/types";
import { TalkingHead } from "./TalkingHead";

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
        bottom: 10,
        left: 14,
        right: 14,
        padding: "10px 12px",
        background: "linear-gradient(rgba(8,12,24,0.76), rgba(8,12,24,0.92))",
        border: "1px solid rgba(255,255,255,0.16)",
        borderRadius: 14,
        boxShadow: "0 10px 28px rgba(0,0,0,0.28)",
        opacity: Math.min(opacity, fadeOut),
        display: "flex",
        flexDirection: "column",
        gap: 8,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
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
              letterSpacing: 0.25,
              fontFamily: "'Noto Sans', system-ui, sans-serif",
            }}
          >
            {speakerLabel}
          </span>
        </div>

        <div style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
          <TalkingHead
            role="teacher"
            active={clip.role === "teacher"}
            accentColor={DEFAULT_VOICES.teacher.color}
            label={DEFAULT_VOICES.teacher.label}
          />
          <TalkingHead
            role="curious"
            active={clip.role === "curious"}
            accentColor={DEFAULT_VOICES.curious.color}
            label={DEFAULT_VOICES.curious.label}
          />
        </div>
      </div>

      <p
        style={{
          color: "white",
          fontSize: 21,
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
