import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

interface StepsSceneProps {
  data: { heading: string; steps: string[] };
  durationInFrames: number;
}

export const StepsScene: React.FC<StepsSceneProps> = ({
  data,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headingProgress = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 100 },
  });

  const framesPerStep = durationInFrames / (data.steps.length + 1);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        padding: "50px 62px 100px",
      }}
    >
      <h2
        style={{
          margin: 0,
          marginBottom: 28,
          fontSize: 38,
          fontWeight: 650,
          color: "#8FE6FF",
          fontFamily: "'Noto Sans', system-ui, sans-serif",
          opacity: interpolate(headingProgress, [0, 1], [0, 1]),
          transform: `translateY(${interpolate(headingProgress, [0, 1], [12, 0])}px)`,
        }}
      >
        {data.heading}
      </h2>

      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {data.steps.map((step, i) => {
          const appearAt = (i + 1) * framesPerStep;
          const progress = spring({
            frame: frame - appearAt,
            fps,
            config: { damping: 20, stiffness: 125 },
          });

          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 14,
                padding: "14px 16px",
                backgroundColor: "rgba(255,255,255,0.07)",
                border: "1px solid rgba(255,255,255,0.16)",
                borderRadius: 14,
                opacity: interpolate(progress, [0, 1], [0, 1]),
                transform: `translateX(${interpolate(progress, [0, 1], [-18, 0])}px)`,
              }}
            >
              <span
                style={{
                  minWidth: 34,
                  height: 34,
                  borderRadius: 999,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 18,
                  fontWeight: 700,
                  color: "#0f1a23",
                  background: "#8FE6FF",
                  fontFamily: "'Noto Sans', system-ui, sans-serif",
                }}
              >
                {i + 1}
              </span>

              <p
                style={{
                  margin: "2px 0 0",
                  color: "rgba(255,255,255,0.94)",
                  fontSize: 25,
                  lineHeight: 1.35,
                  fontFamily: "'Noto Sans', system-ui, sans-serif",
                }}
              >
                {step}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
