import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { KineticHeading } from "../components/KineticHeading";

interface QuizSceneProps {
  data: {
    question: string;
    options: string[];
    answer: string;
    explanation: string;
  };
  durationInFrames: number;
}

export const QuizScene: React.FC<QuizSceneProps> = ({
  data,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const revealStart = Math.max(
    0,
    Math.min(durationInFrames - 8, Math.floor(durationInFrames * 0.55))
  );
  const revealProgress = spring({
    frame: frame - revealStart,
    fps,
    config: { damping: 16, stiffness: 95 },
  });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        padding: "44px 60px 100px",
      }}
    >
      <div
        style={{
          alignSelf: "flex-start",
          marginBottom: 10,
          padding: "6px 12px",
          borderRadius: 999,
          border: "1px solid rgba(255,255,255,0.22)",
          backgroundColor: "rgba(255,255,255,0.08)",
          color: "#C5D8FF",
          fontSize: 16,
          fontWeight: 700,
          letterSpacing: 1,
          textTransform: "uppercase",
          fontFamily: "'Noto Sans', system-ui, sans-serif",
        }}
      >
        Quick Check
      </div>

      <KineticHeading
        text={data.question}
        fontSize={34}
        fontWeight={650}
        color="#E5ECFF"
        delay={3}
        style={{ marginBottom: 20, maxWidth: 1140 }}
      />

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {data.options.map((option, i) => {
          const optionProgress = spring({
            frame: frame - 10 - i * 6,
            fps,
            config: { damping: 20, stiffness: 125 },
          });

          const isCorrect = option.trim().toLowerCase() === data.answer.trim().toLowerCase();
          const highlight = isCorrect
            ? interpolate(revealProgress, [0, 1], [0, 1])
            : 0;

          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                borderRadius: 12,
                padding: "12px 14px",
                border: "1px solid rgba(255,255,255,0.2)",
                backgroundColor: isCorrect
                  ? `rgba(130, 232, 179, ${0.06 + highlight * 0.22})`
                  : "rgba(255,255,255,0.06)",
                boxShadow: isCorrect
                  ? `0 0 ${Math.round(highlight * 16)}px rgba(130,232,179,0.5)`
                  : "none",
                opacity: interpolate(optionProgress, [0, 1], [0, 1]),
                transform: `translateX(${interpolate(optionProgress, [0, 1], [-14, 0])}px)`,
              }}
            >
              <span
                style={{
                  minWidth: 32,
                  height: 32,
                  borderRadius: 999,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "rgba(255,255,255,0.12)",
                  color: "#EAF0FF",
                  fontSize: 16,
                  fontWeight: 700,
                  fontFamily: "'Noto Sans', system-ui, sans-serif",
                }}
              >
                {String.fromCharCode(65 + i)}
              </span>
              <p
                style={{
                  margin: 0,
                  color: "rgba(255,255,255,0.93)",
                  fontSize: 22,
                  lineHeight: 1.3,
                  fontFamily: "'Noto Sans', system-ui, sans-serif",
                }}
              >
                {option}
              </p>
            </div>
          );
        })}
      </div>

      <div
        style={{
          marginTop: 12,
          backgroundColor: "rgba(197,216,255,0.12)",
          border: "1px solid rgba(197,216,255,0.35)",
          borderRadius: 14,
          padding: "10px 12px",
          opacity: interpolate(revealProgress, [0, 1], [0, 1]),
          transform: `translateY(${interpolate(revealProgress, [0, 1], [10, 0])}px)`,
        }}
      >
        <p
          style={{
            margin: 0,
            color: "#E5ECFF",
            fontSize: 19,
            fontWeight: 600,
            lineHeight: 1.35,
            fontFamily: "'Noto Sans', system-ui, sans-serif",
          }}
        >
          {`Answer: ${data.answer}. ${data.explanation}`}
        </p>
      </div>
    </div>
  );
};
