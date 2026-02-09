import { interpolate, useCurrentFrame } from "remotion";

const GRADIENTS: Record<string, [string, string]> = {
  title: ["#1a1a2e", "#16213e"],
  bullets: ["#0f0f23", "#1a1a3e"],
  highlight: ["#1a0a2e", "#2d1b4e"],
  summary: ["#0a1a1a", "#1a2e2e"],
  definition: ["#1a1a0a", "#2e2e1a"],
  steps: ["#0f1a23", "#1a2e3e"],
  comparison: ["#1a0f1a", "#2e1a2e"],
};

export const Background: React.FC<{
  type: string;
  children: React.ReactNode;
}> = ({ type, children }) => {
  const frame = useCurrentFrame();
  const [from, to] = GRADIENTS[type] ?? GRADIENTS.bullets;

  // Subtle gradient shift
  const angle = interpolate(frame, [0, 300], [135, 145], {
    extrapolateRight: "clamp",
  });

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
      {children}
    </div>
  );
};
