import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

interface DefinitionSceneProps {
  data: { term: string; definition: string; etymology?: string };
  durationInFrames: number;
}

export const DefinitionScene: React.FC<DefinitionSceneProps> = ({ data }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const termProgress = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 90 },
  });

  const cardProgress = spring({
    frame: frame - 10,
    fps,
    config: { damping: 20, stiffness: 110 },
  });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 22,
        height: "100%",
        padding: "52px 64px 100px",
      }}
    >
      <h2
        style={{
          margin: 0,
          fontSize: 54,
          fontWeight: 700,
          letterSpacing: 0.5,
          color: "#F6E27A",
          fontFamily: "'Noto Sans', system-ui, sans-serif",
          opacity: interpolate(termProgress, [0, 1], [0, 1]),
          transform: `translateY(${interpolate(termProgress, [0, 1], [14, 0])}px)`,
        }}
      >
        {data.term}
      </h2>

      <div
        style={{
          backgroundColor: "rgba(255,255,255,0.08)",
          border: "1px solid rgba(255,255,255,0.18)",
          borderRadius: 20,
          padding: "26px 28px",
          opacity: interpolate(cardProgress, [0, 1], [0, 1]),
          transform: `translateY(${interpolate(cardProgress, [0, 1], [20, 0])}px)`,
        }}
      >
        <p
          style={{
            margin: 0,
            color: "rgba(255,255,255,0.94)",
            fontSize: 31,
            lineHeight: 1.38,
            fontFamily: "'Noto Sans', system-ui, sans-serif",
          }}
        >
          {data.definition}
        </p>

        {data.etymology ? (
          <p
            style={{
              margin: "16px 0 0",
              color: "rgba(255,255,255,0.68)",
              fontSize: 22,
              lineHeight: 1.35,
              fontFamily: "'Noto Sans', system-ui, sans-serif",
            }}
          >
            {`Origin: ${data.etymology}`}
          </p>
        ) : null}
      </div>
    </div>
  );
};
