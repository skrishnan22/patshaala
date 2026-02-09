import { useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { TypewriterText } from "../components/TypewriterText";

interface TitleSceneProps {
  data: { title: string; subtitle: string };
  durationInFrames: number;
}

export const TitleScene: React.FC<TitleSceneProps> = ({ data, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleProgress = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 80 },
  });

  const subtitleProgress = spring({
    frame: frame - 15,
    fps,
    config: { damping: 20, stiffness: 100 },
  });

  const titleScale = interpolate(titleProgress, [0, 1], [0.8, 1]);
  const titleOpacity = interpolate(titleProgress, [0, 1], [0, 1]);

  const subtitleOpacity = interpolate(subtitleProgress, [0, 1], [0, 1]);
  const subtitleY = interpolate(subtitleProgress, [0, 1], [30, 0]);
  const exitProgress = spring({
    frame: frame - Math.max(0, durationInFrames - 16),
    fps,
    config: { damping: 22, stiffness: 120 },
  });
  const exitOpacity = interpolate(exitProgress, [0, 1], [1, 0.86]);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        height: "100%",
        padding: "0 60px",
        paddingBottom: 80, // room for speaker indicator
        opacity: exitOpacity,
      }}
    >
      <div
        style={{
          marginBottom: 14,
          padding: "8px 14px",
          borderRadius: 999,
          border: "1px solid rgba(255,255,255,0.25)",
          backgroundColor: "rgba(255,255,255,0.08)",
          color: "#D2E5FF",
          fontSize: 16,
          letterSpacing: 1,
          fontWeight: 700,
          textTransform: "uppercase",
          fontFamily: "'Noto Sans', system-ui, sans-serif",
          opacity: subtitleOpacity,
        }}
      >
        Lesson
      </div>
      <h1
        style={{
          fontSize: 56,
          fontWeight: 750,
          color: "white",
          textAlign: "center",
          fontFamily: "'Noto Sans', system-ui, sans-serif",
          opacity: titleOpacity,
          transform: `scale(${titleScale})`,
          margin: 0,
          minHeight: 78,
        }}
      >
        <TypewriterText text={data.title} startFrame={5} charsPerSecond={16} />
      </h1>
      <p
        style={{
          fontSize: 24,
          color: "rgba(255,255,255,0.82)",
          textAlign: "center",
          fontFamily: "'Noto Sans', system-ui, sans-serif",
          opacity: subtitleOpacity,
          transform: `translateY(${subtitleY}px)`,
          marginTop: 16,
        }}
      >
        {data.subtitle}
      </p>
    </div>
  );
};
