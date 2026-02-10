import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { KineticHeading } from "../components/KineticHeading";
import { GlassCard, PillLabel, SceneFrame } from "../components/ScenePrimitives";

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
    <SceneFrame padding="46px 62px" bottomInset={100}>
      <PillLabel text="Timeline" color="#B4D9FF" style={{ marginBottom: 10 }} />
      <KineticHeading
        text={data.heading}
        fontSize={38}
        fontWeight={650}
        color="#9DD5FF"
        delay={2}
        style={{ marginBottom: 22 }}
      />

      <div style={{ position: "relative", flex: 1, minHeight: 0 }}>
        <div
          style={{
            position: "absolute",
            left: "50%",
            transform: "translateX(-50%)",
            top: 6,
            bottom: 8,
            width: 3,
            borderRadius: 999,
            background:
              "linear-gradient(180deg, rgba(157,213,255,0.95), rgba(157,213,255,0.28) 70%, rgba(157,213,255,0.12))",
          }}
        />

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {data.events.map((event, i) => {
            const side = i % 2 === 0 ? "left" : "right";
            const appearAt = (i + 1) * framesPerEvent;
            const progress = spring({
              frame: frame - appearAt,
              fps,
              config: { damping: 20, stiffness: 120 },
            });
            const xShift = interpolate(
              progress,
              [0, 1],
              [side === "left" ? -20 : 20, 0]
            );

            return (
              <div
                key={i}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 56px 1fr",
                  alignItems: "center",
                  minHeight: 74,
                  opacity: interpolate(progress, [0, 1], [0, 1]),
                  transform: `translateX(${xShift}px)`,
                }}
              >
                {side === "left" ? (
                  <GlassCard
                    tone="cool"
                    style={{
                      justifySelf: "stretch",
                      marginRight: 8,
                    }}
                  >
                    <h3
                      style={{
                        margin: 0,
                        marginBottom: 4,
                        fontSize: 21,
                        fontWeight: 700,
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
                        fontSize: 19,
                        lineHeight: 1.32,
                        fontFamily: "'Noto Sans', system-ui, sans-serif",
                      }}
                    >
                      {event.detail}
                    </p>
                  </GlassCard>
                ) : (
                  <div />
                )}

                <div
                  style={{
                    justifySelf: "center",
                    width: 14,
                    height: 14,
                    borderRadius: 999,
                    backgroundColor: "#9DD5FF",
                    boxShadow: "0 0 0 5px rgba(157,213,255,0.22)",
                  }}
                />

                {side === "right" ? (
                  <GlassCard
                    tone="cool"
                    style={{
                      justifySelf: "stretch",
                      marginLeft: 8,
                    }}
                  >
                    <h3
                      style={{
                        margin: 0,
                        marginBottom: 4,
                        fontSize: 21,
                        fontWeight: 700,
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
                        fontSize: 19,
                        lineHeight: 1.32,
                        fontFamily: "'Noto Sans', system-ui, sans-serif",
                      }}
                    >
                      {event.detail}
                    </p>
                  </GlassCard>
                ) : (
                  <div />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </SceneFrame>
  );
};
