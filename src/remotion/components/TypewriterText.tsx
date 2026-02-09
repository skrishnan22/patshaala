import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";

interface TypewriterTextProps {
  text: string;
  startFrame?: number;
  charsPerSecond?: number;
  showCursor?: boolean;
  cursorChar?: string;
  style?: React.CSSProperties;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function splitGraphemes(text: string): string[] {
  const segmenterCtor = (
    Intl as unknown as {
      Segmenter?: new (
        locales?: string | string[],
        options?: { granularity?: "grapheme" | "word" | "sentence" }
      ) => { segment: (input: string) => Iterable<{ segment: string }> };
    }
  ).Segmenter;

  if (segmenterCtor) {
    const segmenter = new segmenterCtor(undefined, { granularity: "grapheme" });
    return Array.from(segmenter.segment(text), (item) => item.segment);
  }

  return Array.from(text);
}

export const TypewriterText: React.FC<TypewriterTextProps> = ({
  text,
  startFrame = 0,
  charsPerSecond = 18,
  showCursor = true,
  cursorChar = "|",
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const graphemes = splitGraphemes(text);

  const elapsedFrames = Math.max(0, frame - startFrame);
  const charsVisible = clamp(
    Math.floor((elapsedFrames / fps) * charsPerSecond),
    0,
    graphemes.length
  );
  const visibleText = graphemes.slice(0, charsVisible).join("");

  const textOpacity = interpolate(elapsedFrames, [0, 4], [0, 1], {
    extrapolateRight: "clamp",
  });

  const blinkRate = Math.max(1, Math.round(fps / 3));
  const cursorVisible = Math.floor(elapsedFrames / blinkRate) % 2 === 0;
  const shouldRenderCursor = showCursor && charsVisible < graphemes.length;

  return (
    <span
      style={{
        opacity: textOpacity,
        ...style,
      }}
    >
      {visibleText}
      {shouldRenderCursor ? (
        <span style={{ opacity: cursorVisible ? 1 : 0.1 }}>{cursorChar}</span>
      ) : null}
    </span>
  );
};
