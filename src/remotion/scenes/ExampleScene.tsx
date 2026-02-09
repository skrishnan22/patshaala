import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { KineticHeading } from "../components/KineticHeading";

interface ExampleSceneProps {
  data: {
    heading: string;
    scenario: string;
    explanation: string;
    takeaway?: string;
  };
  durationInFrames: number;
}

export const ExampleScene: React.FC<ExampleSceneProps> = ({
  data,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const stagger = Math.max(4, Math.min(12, Math.floor(durationInFrames / 12)));

  const scenarioProgress = spring({
    frame: frame - stagger,
    fps,
    config: { damping: 20, stiffness: 120 },
  });

  const explanationProgress = spring({
    frame: frame - stagger * 2,
    fps,
    config: { damping: 20, stiffness: 120 },
  });

  const takeawayProgress = spring({
    frame: frame - stagger * 3,
    fps,
    config: { damping: 20, stiffness: 120 },
  });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        padding: "46px 60px 100px",
      }}
    >
      <KineticHeading
        text={data.heading}
        fontSize={38}
        fontWeight={650}
        color="#B8F5D0"
        delay={2}
        style={{ marginBottom: 24 }}
      />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 14,
          alignItems: "stretch",
          flex: 1,
          minHeight: 0,
        }}
      >
        <div
          style={{
            backgroundColor: "rgba(255,255,255,0.08)",
            border: "1px solid rgba(255,255,255,0.2)",
            borderRadius: 16,
            padding: "18px 18px 16px",
            opacity: interpolate(scenarioProgress, [0, 1], [0, 1]),
            transform: `translateX(${interpolate(scenarioProgress, [0, 1], [-18, 0])}px)`,
          }}
        >
          <p
            style={{
              margin: 0,
              marginBottom: 10,
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: 1,
              textTransform: "uppercase",
              color: "#BDE0FF",
              fontFamily: "'Noto Sans', system-ui, sans-serif",
            }}
          >
            Scenario
          </p>
          <p
            style={{
              margin: 0,
              fontSize: 25,
              lineHeight: 1.35,
              color: "rgba(255,255,255,0.93)",
              fontFamily: "'Noto Sans', system-ui, sans-serif",
            }}
          >
            {data.scenario}
          </p>
        </div>

        <div
          style={{
            backgroundColor: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.2)",
            borderRadius: 16,
            padding: "18px 18px 16px",
            opacity: interpolate(explanationProgress, [0, 1], [0, 1]),
            transform: `translateX(${interpolate(explanationProgress, [0, 1], [18, 0])}px)`,
          }}
        >
          <p
            style={{
              margin: 0,
              marginBottom: 10,
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: 1,
              textTransform: "uppercase",
              color: "#D1F7E0",
              fontFamily: "'Noto Sans', system-ui, sans-serif",
            }}
          >
            Why it matters
          </p>
          <p
            style={{
              margin: 0,
              fontSize: 25,
              lineHeight: 1.35,
              color: "rgba(255,255,255,0.93)",
              fontFamily: "'Noto Sans', system-ui, sans-serif",
            }}
          >
            {data.explanation}
          </p>
        </div>
      </div>

      {data.takeaway ? (
        <div
          style={{
            marginTop: 12,
            alignSelf: "flex-start",
            backgroundColor: "rgba(184,245,208,0.14)",
            border: "1px solid rgba(184,245,208,0.35)",
            borderRadius: 999,
            padding: "8px 14px",
            opacity: interpolate(takeawayProgress, [0, 1], [0, 1]),
            transform: `translateY(${interpolate(takeawayProgress, [0, 1], [10, 0])}px)`,
          }}
        >
          <p
            style={{
              margin: 0,
              fontSize: 18,
              color: "#D9FAE7",
              fontWeight: 600,
              fontFamily: "'Noto Sans', system-ui, sans-serif",
            }}
          >
            {`Takeaway: ${data.takeaway}`}
          </p>
        </div>
      ) : null}
    </div>
  );
};
