import { useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";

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

  const headingProgress = spring({
    frame,
    fps,
    config: { damping: 20, stiffness: 100 },
  });

  const framesPerBullet = durationInFrames / (data.items.length + 1); // +1 for heading

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        padding: "48px 60px",
        paddingBottom: 100, // room for speaker indicator
        height: "100%",
      }}
    >
      <h2
        style={{
          fontSize: 36,
          fontWeight: 600,
          color: "white",
          fontFamily: "'Noto Sans', system-ui, sans-serif",
          opacity: interpolate(headingProgress, [0, 1], [0, 1]),
          transform: `translateY(${interpolate(headingProgress, [0, 1], [15, 0])}px)`,
          margin: 0,
          marginBottom: 32,
        }}
      >
        {data.heading}
      </h2>

      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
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
            </div>
          );
        })}
      </div>
    </div>
  );
};
