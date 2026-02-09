import { useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";

interface TitleSceneProps {
  data: { title: string; subtitle: string };
  durationInFrames: number;
}

export const TitleScene: React.FC<TitleSceneProps> = ({ data }) => {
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
      }}
    >
      <h1
        style={{
          fontSize: 52,
          fontWeight: 700,
          color: "white",
          textAlign: "center",
          fontFamily: "'Noto Sans', system-ui, sans-serif",
          opacity: titleOpacity,
          transform: `scale(${titleScale})`,
          margin: 0,
        }}
      >
        {data.title}
      </h1>
      <p
        style={{
          fontSize: 24,
          color: "rgba(255,255,255,0.7)",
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
