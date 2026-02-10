import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { KineticHeading } from "../components/KineticHeading";
import { GlassCard, PillLabel, SceneFrame } from "../components/ScenePrimitives";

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

  const framesPerStep = Math.max(8, durationInFrames / (data.steps.length + 1));

  return (
    <SceneFrame padding="50px 62px" bottomInset={100}>
      <PillLabel text="Process" color="#ACEFFF" style={{ marginBottom: 10 }} />
      <KineticHeading
        text={data.heading}
        fontSize={38}
        fontWeight={650}
        color="#8FE6FF"
        delay={2}
        style={{ marginBottom: 22 }}
      />

      <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 10 }}>
        <div
          style={{
            position: "absolute",
            left: 20,
            top: 12,
            bottom: 12,
            width: 3,
            borderRadius: 999,
            background:
              "linear-gradient(180deg, rgba(143,230,255,0.88), rgba(143,230,255,0.18) 75%)",
          }}
        />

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
                alignItems: "center",
                gap: 14,
                opacity: interpolate(progress, [0, 1], [0, 1]),
                transform: `translateX(${interpolate(progress, [0, 1], [-18, 0])}px)`,
              }}
            >
              <span
                style={{
                  position: "relative",
                  zIndex: 2,
                  minWidth: 40,
                  height: 40,
                  borderRadius: 999,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 17,
                  fontWeight: 700,
                  color: "#092130",
                  background: "#8FE6FF",
                  border: "2px solid rgba(10,29,40,0.35)",
                  boxShadow: "0 0 0 4px rgba(143,230,255,0.2)",
                  fontFamily: "'Noto Sans', system-ui, sans-serif",
                }}
              >
                {i + 1}
              </span>

              <GlassCard
                tone="cool"
                style={{
                  flex: 1,
                  padding: "12px 14px",
                  minHeight: 62,
                }}
              >
                <p
                  style={{
                    margin: 0,
                    marginBottom: 5,
                    color: "#BCEFFF",
                    fontSize: 13,
                    lineHeight: 1.1,
                    letterSpacing: 0.7,
                    fontWeight: 700,
                    textTransform: "uppercase",
                    fontFamily: "'Noto Sans', system-ui, sans-serif",
                  }}
                >
                  {`Step ${i + 1}`}
                </p>
                <p
                  style={{
                    margin: 0,
                    color: "rgba(255,255,255,0.94)",
                    fontSize: 23,
                    lineHeight: 1.32,
                    fontFamily: "'Noto Sans', system-ui, sans-serif",
                  }}
                >
                  {step}
                </p>
              </GlassCard>
            </div>
          );
        })}
      </div>
    </SceneFrame>
  );
};
