import { useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";

interface SummarySceneProps {
  data: { heading: string; points: string[] };
  durationInFrames: number;
}

export const SummaryScene: React.FC<SummarySceneProps> = ({
  data,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headingProgress = spring({
    frame,
    fps,
    config: { damping: 20, stiffness: 100 },
  });

  const framesPerPoint = durationInFrames / (data.points.length + 1);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        padding: "48px 60px",
        paddingBottom: 100,
        height: "100%",
      }}
    >
      <h2
        style={{
          fontSize: 36,
          fontWeight: 600,
          color: "#4CAF50",
          fontFamily: "'Noto Sans', system-ui, sans-serif",
          opacity: interpolate(headingProgress, [0, 1], [0, 1]),
          margin: 0,
          marginBottom: 32,
        }}
      >
        {data.heading}
      </h2>

      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        {data.points.map((point, i) => {
          const appearAt = (i + 1) * framesPerPoint;
          const progress = spring({
            frame: frame - appearAt,
            fps,
            config: { damping: 18, stiffness: 120 },
          });

          const opacity = interpolate(progress, [0, 1], [0, 1]);
          const translateX = interpolate(progress, [0, 1], [-20, 0]);
          const checkScale = interpolate(progress, [0, 1], [0, 1]);

          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                opacity,
                transform: `translateX(${translateX}px)`,
              }}
            >
              <span
                style={{
                  fontSize: 24,
                  transform: `scale(${checkScale})`,
                  display: "inline-block",
                }}
              >
                {"\u2705"}
              </span>
              <span
                style={{
                  fontSize: 24,
                  color: "rgba(255,255,255,0.9)",
                  fontFamily: "'Noto Sans', system-ui, sans-serif",
                }}
              >
                {point}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
