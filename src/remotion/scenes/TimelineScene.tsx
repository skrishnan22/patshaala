import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { KineticHeading } from "../components/KineticHeading";

interface TimelineSceneProps {
  data: {
    heading: string;
    events: Array<{ label: string; detail: string }>;
  };
  durationInFrames: number;
}

export const TimelineScene: React.FC<TimelineSceneProps> = ({
  data,
  durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const framesPerEvent = Math.max(8, durationInFrames / (data.events.length + 1));

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        padding: "46px 62px 100px",
      }}
    >
      <KineticHeading
        text={data.heading}
        fontSize={38}
        fontWeight={650}
        color="#9DD5FF"
        delay={2}
        style={{ marginBottom: 28 }}
      />

      <div style={{ position: "relative", flex: 1 }}>
        <div
          style={{
            position: "absolute",
            left: 18,
            top: 2,
            bottom: 8,
            width: 2,
            background: "linear-gradient(#9DD5FF, rgba(157,213,255,0.15))",
          }}
        />

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {data.events.map((event, i) => {
            const appearAt = (i + 1) * framesPerEvent;
            const progress = spring({
              frame: frame - appearAt,
              fps,
              config: { damping: 20, stiffness: 120 },
            });

            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 14,
                  opacity: interpolate(progress, [0, 1], [0, 1]),
                  transform: `translateX(${interpolate(progress, [0, 1], [-18, 0])}px)`,
                }}
              >
                <div
                  style={{
                    marginTop: 8,
                    minWidth: 12,
                    width: 12,
                    height: 12,
                    borderRadius: 999,
                    backgroundColor: "#9DD5FF",
                    boxShadow: "0 0 0 5px rgba(157,213,255,0.22)",
                  }}
                />

                <div
                  style={{
                    flex: 1,
                    backgroundColor: "rgba(255,255,255,0.08)",
                    border: "1px solid rgba(255,255,255,0.2)",
                    borderRadius: 14,
                    padding: "12px 14px",
                  }}
                >
                  <h3
                    style={{
                      margin: 0,
                      marginBottom: 6,
                      fontSize: 24,
                      fontWeight: 650,
                      color: "#DDEEFF",
                      fontFamily: "'Noto Sans', system-ui, sans-serif",
                    }}
                  >
                    {event.label}
                  </h3>
                  <p
                    style={{
                      margin: 0,
                      color: "rgba(255,255,255,0.9)",
                      fontSize: 22,
                      lineHeight: 1.32,
                      fontFamily: "'Noto Sans', system-ui, sans-serif",
                    }}
                  >
                    {event.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
