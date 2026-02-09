import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

interface KineticHeadingProps {
  text: string;
  delay?: number;
  fontSize?: number;
  color?: string;
  fontWeight?: number;
  align?: "left" | "center" | "right";
  letterSpacing?: number;
  wordStaggerFrames?: number;
  style?: React.CSSProperties;
}

export const KineticHeading: React.FC<KineticHeadingProps> = ({
  text,
  delay = 0,
  fontSize = 38,
  color = "white",
  fontWeight = 650,
  align = "left",
  letterSpacing = 0.2,
  wordStaggerFrames = 3,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.trim().split(/\s+/).filter(Boolean);

  return (
    <div
      style={{
        margin: 0,
        fontSize,
        fontWeight,
        color,
        lineHeight: 1.18,
        letterSpacing,
        textAlign: align,
        fontFamily: "'Noto Sans', system-ui, sans-serif",
        ...style,
      }}
    >
      {words.map((word, index) => {
        const progress = spring({
          frame: frame - delay - index * wordStaggerFrames,
          fps,
          config: { damping: 20, stiffness: 120 },
        });

        const opacity = interpolate(progress, [0, 1], [0, 1]);
        const translateY = interpolate(progress, [0, 1], [18, 0]);
        const rotate = interpolate(progress, [0, 1], [-5 + (index % 3) * 2, 0]);
        const scale = interpolate(progress, [0, 1], [0.96, 1]);

        return (
          <span
            key={`${word}-${index}`}
            style={{
              display: "inline-block",
              marginRight: index === words.length - 1 ? 0 : 10,
              opacity,
              transform: `translateY(${translateY}px) rotate(${rotate}deg) scale(${scale})`,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};
