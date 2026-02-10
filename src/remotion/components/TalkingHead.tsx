import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { DialogueClip } from "@/lib/pipeline/types";

interface TalkingHeadProps {
  role: DialogueClip["role"];
  active: boolean;
  accentColor: string;
  label: string;
}

type MouthState = "rest" | "small" | "wide" | "smile";

const baseHeadStyle: React.CSSProperties = {
  position: "relative",
  width: 48,
  height: 48,
  borderRadius: 999,
  overflow: "hidden",
  background: "linear-gradient(180deg, #192645 0%, #10182A 100%)",
  border: "1px solid rgba(255,255,255,0.22)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

const faceColors: Record<DialogueClip["role"], string> = {
  teacher: "#E4BF9B",
  curious: "#F0CCAE",
};

const hairColors: Record<DialogueClip["role"], string> = {
  teacher: "#2C201A",
  curious: "#3E2A2A",
};

const shirtColors: Record<DialogueClip["role"], string> = {
  teacher: "#2D6EA8",
  curious: "#9159C8",
};

function getBlink(frame: number, role: DialogueClip["role"]): number {
  const offset = role === "teacher" ? 19 : 61;
  const cycle = role === "teacher" ? 116 : 104;
  const local = (frame + offset) % cycle;

  if (local > 7) return 0;
  const t = local / 7;
  return Math.sin(t * Math.PI);
}

function getMouthState(frame: number, active: boolean): MouthState {
  if (!active) return "rest";
  const cycle = Math.floor(frame / 3) % 4;

  if (cycle === 0) return "small";
  if (cycle === 1) return "wide";
  if (cycle === 2) return "small";
  return "smile";
}

export const TalkingHead: React.FC<TalkingHeadProps> = ({
  role,
  active,
  accentColor,
  label,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const activeSpring = spring({
    frame,
    fps,
    config: { damping: 20, stiffness: 160 },
  });

  const idleSpring = spring({
    frame: frame - 4,
    fps,
    config: { damping: 26, stiffness: 120 },
  });

  const pulse = active ? 1 + 0.03 * Math.sin(frame / 3.2) : 1;
  const scale = interpolate(active ? activeSpring : idleSpring, [0, 1], [0.96, 1]) * pulse;
  const opacity = active ? 1 : 0.68;
  const yOffset = active ? -1.5 + 1.5 * Math.sin(frame / 8) : 0;
  const blink = getBlink(frame, role);
  const eyeRy = Math.max(0.15, 1.05 - blink * 0.9);
  const mouthState = getMouthState(frame, active);

  const faceColor = faceColors[role];
  const hairColor = hairColors[role];
  const shirtColor = shirtColors[role];
  const isTeacher = role === "teacher";

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 4,
        transform: `translateY(${yOffset}px) scale(${scale})`,
        opacity,
      }}
    >
      <div
        style={{
          ...baseHeadStyle,
          boxShadow: active
            ? `0 0 0 2px ${accentColor}, 0 8px 18px rgba(0,0,0,0.35)`
            : "0 6px 14px rgba(0,0,0,0.28)",
        }}
      >
        <svg width="48" height="48" viewBox="0 0 48 48" aria-hidden>
          <defs>
            <linearGradient id={`head-rim-${role}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(255,255,255,0.36)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0)" />
            </linearGradient>
          </defs>

          <circle cx="24" cy="24" r="23" fill="transparent" />

          <path d="M4 48 C8 39, 40 39, 44 48 Z" fill={shirtColor} opacity="0.9" />
          <rect x="21" y="35.8" width="6" height="5.5" rx="2" fill={faceColor} opacity="0.95" />

          <ellipse cx="15.2" cy="24.4" rx="1.45" ry="2.1" fill={faceColor} opacity="0.9" />
          <ellipse cx="32.8" cy="24.4" rx="1.45" ry="2.1" fill={faceColor} opacity="0.9" />

          <ellipse cx="24" cy="24.6" rx="12.6" ry="13.8" fill={faceColor} />
          <ellipse cx="24" cy="25.6" rx="10.1" ry="10.8" fill="rgba(255,255,255,0.08)" />

          {isTeacher ? (
            <>
              <path
                d="M10.2 18 C10.7 9.2, 20.2 6, 24.2 6 C30.2 6, 37.1 10.4, 37.7 18.5 L34.2 17.6 C32.5 14.4, 28.6 12.3, 23.9 12.3 C18.5 12.3, 14.5 14.8, 12.8 18.2 Z"
                fill={hairColor}
              />
              <path
                d="M12 20 C12.6 16.8, 14.4 14.8, 17.2 13.8"
                stroke="rgba(255,255,255,0.14)"
                strokeWidth="0.8"
                fill="none"
              />
              <path
                d="M19.4 28.5 C21 29.8, 27 29.8, 28.6 28.5"
                fill="none"
                stroke="#5C3F2E"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </>
          ) : (
            <>
              <path
                d="M9.2 18.3 C9.7 7.8, 19.2 5, 24 5 C31 5, 38.2 9.9, 38.8 19.2 L35.8 19.8 C34.3 15.6, 30.1 12.8, 24.3 12.8 C18.4 12.8, 13.8 16, 12.2 20.4 Z"
                fill={hairColor}
              />
              <path d="M10.2 21 C9.8 28.4, 10.6 33.6, 13 37.2" fill="none" stroke={hairColor} strokeWidth="2.6" />
              <path d="M37.8 21 C38.2 28.4, 37.4 33.6, 35 37.2" fill="none" stroke={hairColor} strokeWidth="2.6" />
            </>
          )}

          {isTeacher ? (
            <>
              <rect
                x="14"
                y="20.2"
                width="7.2"
                height="4"
                rx="1.7"
                fill="none"
                stroke="#182235"
                strokeWidth="1.2"
              />
              <rect
                x="26.8"
                y="20.2"
                width="7.2"
                height="4"
                rx="1.7"
                fill="none"
                stroke="#182235"
                strokeWidth="1.2"
              />
              <line x1="21.2" y1="22.2" x2="26.8" y2="22.2" stroke="#182235" strokeWidth="1" />
            </>
          ) : null}

          <path d="M20.8 18.8 Q24 18 27.2 18.8" fill="none" stroke="#674432" strokeWidth="0.95" />

          <ellipse cx="18.5" cy="23.6" rx="1" ry={eyeRy} fill="#1A2434" />
          <ellipse cx="29.5" cy="23.6" rx="1" ry={eyeRy} fill="#1A2434" />

          {!isTeacher ? (
            <>
              <path d="M16.8 21.3 Q18.6 19.8 20.2 21.3" fill="none" stroke="#5D3F34" strokeWidth="0.8" />
              <path d="M27.8 21.3 Q29.4 19.8 31.2 21.3" fill="none" stroke="#5D3F34" strokeWidth="0.8" />
            </>
          ) : null}

          <path d="M24 24.7 L23.2 28.1 Q24 28.6 24.8 28.1 Z" fill="rgba(99,69,47,0.55)" />

          {mouthState === "rest" ? (
            <path
              d="M19.8 32 Q24 33.2 28.2 32"
              fill="none"
              stroke="#8C3F4A"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          ) : null}

          {mouthState === "small" ? (
            <ellipse cx="24" cy="32.1" rx="2.4" ry="1.35" fill="#A84B57" />
          ) : null}

          {mouthState === "wide" ? (
            <>
              <ellipse cx="24" cy="32.1" rx="3" ry="2.15" fill="#98404D" />
              <ellipse cx="24" cy="31.2" rx="2.1" ry="0.74" fill="rgba(255,220,220,0.75)" />
            </>
          ) : null}

          {mouthState === "smile" ? (
            <path
              d="M19.6 31.3 Q24 34.2 28.4 31.3"
              fill="none"
              stroke="#A84B57"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
          ) : null}

          {isTeacher ? (
            <path
              d="M18.9 28 Q24 30.1 29.1 28"
              fill="none"
              stroke="#593D2D"
              strokeWidth="1"
              strokeLinecap="round"
            />
          ) : (
            <path
              d="M14.2 16.6 C17.4 13.1, 30.6 13.1, 33.8 16.6"
              fill="none"
              stroke="#5E3D34"
              strokeWidth="1"
              strokeLinecap="round"
              opacity="0.65"
            />
          )}

          {!isTeacher ? <circle cx="18.1" cy="29.1" r="1.1" fill="rgba(236,151,166,0.26)" /> : null}
          {!isTeacher ? <circle cx="29.9" cy="29.1" r="1.1" fill="rgba(236,151,166,0.26)" /> : null}

          <circle cx="24" cy="24" r="22.5" fill={`url(#head-rim-${role})`} opacity="0.4" />
        </svg>
      </div>

      <span
        style={{
          fontSize: 10,
          fontWeight: 700,
          color: active ? accentColor : "rgba(255,255,255,0.72)",
          lineHeight: 1,
          fontFamily: "'Noto Sans', system-ui, sans-serif",
          letterSpacing: 0.2,
          textTransform: "uppercase",
        }}
      >
        {label}
      </span>
    </div>
  );
};
