import { useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";

interface HighlightSceneProps {
  data: { text: string; emphasis?: string };
  durationInFrames: number;
}

export const HighlightScene: React.FC<HighlightSceneProps> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 60 },
  });

  const opacity = interpolate(progress, [0, 1], [0, 1]);
  const scale = interpolate(progress, [0, 1], [0.9, 1]);

  // If there's an emphasis substring, highlight it
  const renderText = () => {
    if (!data.emphasis || !data.text.includes(data.emphasis)) {
      return <>{data.text}</>;
    }

    const parts = data.text.split(data.emphasis);
    return (
      <>
        {parts[0]}
        <span
          style={{
            color: "#FFD700",
            fontWeight: 700,
          }}
        >
          {data.emphasis}
        </span>
        {parts[1]}
      </>
    );
  };

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        height: "100%",
        padding: "0 80px",
        paddingBottom: 80,
      }}
    >
      <p
        style={{
          fontSize: 40,
          fontWeight: 500,
          color: "white",
          textAlign: "center",
          fontFamily: "'Noto Sans', system-ui, sans-serif",
          lineHeight: 1.5,
          opacity,
          transform: `scale(${scale})`,
        }}
      >
        {renderText()}
      </p>
    </div>
  );
};
