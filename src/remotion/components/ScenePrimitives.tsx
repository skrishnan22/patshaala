interface SceneFrameProps {
  children: React.ReactNode;
  padding?: string;
  bottomInset?: number;
  gap?: number;
  style?: React.CSSProperties;
}

export const SceneFrame: React.FC<SceneFrameProps> = ({
  children,
  padding = "48px 60px",
  bottomInset = 100,
  gap = 0,
  style,
}) => {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        padding,
        paddingBottom: bottomInset,
        gap,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

interface GlassCardProps {
  children: React.ReactNode;
  tone?: "base" | "warm" | "cool";
  style?: React.CSSProperties;
}

const TONE_STYLES: Record<NonNullable<GlassCardProps["tone"]>, React.CSSProperties> = {
  base: {
    backgroundColor: "rgba(255,255,255,0.08)",
    border: "1px solid rgba(255,255,255,0.2)",
  },
  warm: {
    backgroundColor: "rgba(255,187,120,0.13)",
    border: "1px solid rgba(255,187,120,0.35)",
  },
  cool: {
    backgroundColor: "rgba(144,224,255,0.13)",
    border: "1px solid rgba(144,224,255,0.35)",
  },
};

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  tone = "base",
  style,
}) => {
  return (
    <div
      style={{
        borderRadius: 16,
        padding: "14px 16px",
        boxShadow: "0 10px 24px rgba(0,0,0,0.16)",
        ...TONE_STYLES[tone],
        ...style,
      }}
    >
      {children}
    </div>
  );
};

interface PillLabelProps {
  text: string;
  color?: string;
  style?: React.CSSProperties;
}

export const PillLabel: React.FC<PillLabelProps> = ({
  text,
  color = "#CFE2FF",
  style,
}) => {
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        borderRadius: 999,
        padding: "6px 10px",
        border: "1px solid rgba(255,255,255,0.22)",
        backgroundColor: "rgba(255,255,255,0.08)",
        color,
        fontSize: 14,
        letterSpacing: 0.8,
        fontWeight: 700,
        textTransform: "uppercase",
        fontFamily: "'Noto Sans', system-ui, sans-serif",
        ...style,
      }}
    >
      {text}
    </div>
  );
};
