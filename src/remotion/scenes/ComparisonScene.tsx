import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { KineticHeading } from "../components/KineticHeading";
import { GlassCard, PillLabel, SceneFrame } from "../components/ScenePrimitives";

interface ComparisonSceneProps {
  data: {
    heading: string;
    left: { label: string; points: string[] };
    right: { label: string; points: string[] };
  };
  durationInFrames: number;
}

const ColumnCard: React.FC<{
  side: "left" | "right";
  label: string;
  points: string[];
  progressFrame: number;
  fps: number;
}> = ({ side, label, points, progressFrame, fps }) => {
  const cardProgress = spring({
    frame: progressFrame,
    fps,
    config: { damping: 18, stiffness: 110 },
  });

  return (
    <GlassCard
      tone={side === "left" ? "warm" : "cool"}
      style={{
        flex: 1,
        borderRadius: 18,
        padding: "18px 18px 16px",
        opacity: interpolate(cardProgress, [0, 1], [0, 1]),
        transform: `translateY(${interpolate(cardProgress, [0, 1], [16, 0])}px)`,
      }}
    >
      <h3
        style={{
          margin: 0,
          marginBottom: 12,
          fontSize: 30,
          fontWeight: 650,
          color: side === "left" ? "#FFB86C" : "#7DE6C3",
          fontFamily: "'Noto Sans', system-ui, sans-serif",
        }}
      >
        {label}
      </h3>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {points.map((point, i) => {
          const pointProgress = spring({
            frame: progressFrame - (i + 1) * 6,
            fps,
            config: { damping: 20, stiffness: 130 },
          });

          return (
            <p
              key={i}
              style={{
                margin: 0,
                color: "rgba(255,255,255,0.9)",
                fontSize: 22,
                lineHeight: 1.3,
                fontFamily: "'Noto Sans', system-ui, sans-serif",
                opacity: interpolate(pointProgress, [0, 1], [0, 1]),
                transform: `translateX(${interpolate(pointProgress, [0, 1], [-10, 0])}px)`,
              }}
            >
              {`- ${point}`}
            </p>
          );
        })}
      </div>
    </GlassCard>
  );
};

export const ComparisonScene: React.FC<ComparisonSceneProps> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <SceneFrame padding="48px 60px" bottomInset={100}>
      <PillLabel text="Compare" color="#EFCFFF" style={{ marginBottom: 10 }} />
      <KineticHeading
        text={data.heading}
        fontSize={37}
        fontWeight={650}
        color="#F5D0FE"
        delay={2}
        style={{ marginBottom: 20 }}
      />

      <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", gap: 14, minHeight: 0 }}>
        <ColumnCard
          side="left"
          label={data.left.label}
          points={data.left.points}
          progressFrame={frame - 6}
          fps={fps}
        />

        <div
          style={{
            alignSelf: "center",
            justifySelf: "center",
            padding: "8px 10px",
            borderRadius: 999,
            border: "1px solid rgba(255,255,255,0.22)",
            backgroundColor: "rgba(255,255,255,0.08)",
            fontFamily: "'Noto Sans', system-ui, sans-serif",
            fontSize: 15,
            fontWeight: 800,
            letterSpacing: 1,
            color: "#FCE7FF",
            transform: `scale(${interpolate(spring({ frame: frame - 10, fps, config: { damping: 18, stiffness: 120 } }), [0, 1], [0.9, 1])})`,
          }}
        >
          VS
        </div>

        <ColumnCard
          side="right"
          label={data.right.label}
          points={data.right.points}
          progressFrame={frame - 12}
          fps={fps}
        />
      </div>
    </SceneFrame>
  );
};
