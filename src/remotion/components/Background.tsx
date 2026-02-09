import { interpolate, useCurrentFrame } from "remotion";
import type { SceneType } from "@/lib/pipeline/types";

const GRADIENTS: Record<SceneType, [string, string]> = {
  title: ["#102142", "#1c2f59"],
  bullets: ["#152244", "#1e3761"],
  definition: ["#2f2349", "#3b2f5c"],
  steps: ["#13344a", "#1d4c66"],
  comparison: ["#4a2840", "#603552"],
  timeline: ["#1a3052", "#214772"],
  example: ["#1f3d3a", "#2e5a55"],
  quiz: ["#27345b", "#344677"],
  highlight: ["#4c2f21", "#6b4733"],
  summary: ["#184035", "#255a4c"],
};

export const Background: React.FC<{
  type: SceneType;
  children: React.ReactNode;
}> = ({ type, children }) => {
  const frame = useCurrentFrame();
  const [from, to] = GRADIENTS[type] ?? GRADIENTS.bullets;

  const angle = interpolate(frame, [0, 360], [132, 148], {
    extrapolateRight: "clamp",
  });
  const glowX = interpolate(frame, [0, 180, 360], [-120, 80, -120]);
  const glowY = interpolate(frame, [0, 240, 480], [40, -20, 40], {
    extrapolateRight: "extend",
  });
  const pulse = 0.85 + 0.15 * Math.sin(frame / 20);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        background: `linear-gradient(${angle}deg, ${from}, ${to})`,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          opacity: 0.1,
        }}
      />

      <div
        style={{
          position: "absolute",
          width: 380,
          height: 380,
          borderRadius: 999,
          background:
            "radial-gradient(circle at center, rgba(255,255,255,0.24), rgba(255,255,255,0.03) 58%, transparent 72%)",
          filter: "blur(2px)",
          right: -100 + glowX,
          top: -120 + glowY,
          transform: `scale(${pulse})`,
        }}
      />

      <div
        style={{
          position: "absolute",
          width: 320,
          height: 320,
          borderRadius: 999,
          background:
            "radial-gradient(circle at center, rgba(180,220,255,0.18), rgba(180,220,255,0.04) 58%, transparent 72%)",
          left: interpolate(frame, [0, 220, 440], [-140, 40, -140]),
          bottom: interpolate(frame, [0, 220, 440], [-140, -80, -140]),
          filter: "blur(2px)",
        }}
      />

      {children}
    </div>
  );
};
