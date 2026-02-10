import { useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import { KineticHeading } from "../components/KineticHeading";
import { GlassCard, PillLabel, SceneFrame } from "../components/ScenePrimitives";

interface BulletSceneProps {
  data: {
    heading: string;
    items: Array<{ text: string; icon?: string }>;
  };
  durationInFrames: number;
}

const ICONS: Record<string, string> = {
  sun: "\u2600\uFE0F",
  droplet: "\uD83D\uDCA7",
  wind: "\uD83C\uDF2C\uFE0F",
  leaf: "\uD83C\uDF3F",
  bolt: "\u26A1",
  star: "\u2B50",
  check: "\u2705",
  book: "\uD83D\uDCDA",
  globe: "\uD83C\uDF0D",
  fire: "\uD83D\uDD25",
};

export const BulletScene: React.FC<BulletSceneProps> = ({
  data,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const framesPerBullet = Math.max(8, durationInFrames / (data.items.length + 1));

  return (
    <SceneFrame padding="48px 60px" bottomInset={100}>
      <PillLabel text="Key Ideas" color="#DAE8FF" style={{ marginBottom: 10 }} />
      <KineticHeading
        text={data.heading}
        fontSize={36}
        fontWeight={650}
        color="#FFFFFF"
        delay={2}
        style={{ marginBottom: 22 }}
      />

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {data.items.map((item, i) => {
          const appearAt = (i + 1) * framesPerBullet;
          const progress = spring({
            frame: frame - appearAt,
            fps,
            config: { damping: 18, stiffness: 120 },
          });

          const opacity = interpolate(progress, [0, 1], [0, 1]);
          const translateX = interpolate(progress, [0, 1], [-30, 0]);

          return (
            <GlassCard
              key={i}
              tone="base"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                padding: "10px 12px",
                opacity,
                transform: `translateX(${translateX}px)`,
              }}
            >
              <span style={{ fontSize: 28 }}>
                {item.icon ? (ICONS[item.icon] ?? "\u25CF") : "\u25CF"}
              </span>
              <span
                style={{
                  fontSize: 26,
                  color: "rgba(255,255,255,0.9)",
                  fontFamily: "'Noto Sans', system-ui, sans-serif",
                }}
              >
                {item.text}
              </span>
            </GlassCard>
          );
        })}
      </div>
    </SceneFrame>
  );
};
