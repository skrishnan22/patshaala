// ── Scene types (LLM output schema) ──

export type SceneType =
  | "title"
  | "bullets"
  | "definition"
  | "steps"
  | "comparison"
  | "timeline"
  | "example"
  | "quiz"
  | "highlight"
  | "summary";

export interface DialogueLine {
  speaker: "teacher" | "curious";
  text: string;
}

interface BaseScene {
  type: SceneType;
  dialogue: DialogueLine[];
}

export interface TitleScene extends BaseScene {
  type: "title";
  data: { title: string; subtitle: string };
}

export interface BulletScene extends BaseScene {
  type: "bullets";
  data: { heading: string; items: Array<{ text: string; icon?: string }> };
}

export interface DefinitionScene extends BaseScene {
  type: "definition";
  data: { term: string; definition: string; etymology?: string };
}

export interface StepsScene extends BaseScene {
  type: "steps";
  data: { heading: string; steps: string[] };
}

export interface ComparisonScene extends BaseScene {
  type: "comparison";
  data: {
    heading: string;
    left: { label: string; points: string[] };
    right: { label: string; points: string[] };
  };
}

export interface TimelineScene extends BaseScene {
  type: "timeline";
  data: {
    heading: string;
    events: Array<{ label: string; detail: string }>;
  };
}

export interface ExampleScene extends BaseScene {
  type: "example";
  data: {
    heading: string;
    scenario: string;
    explanation: string;
    takeaway?: string;
  };
}

export interface QuizScene extends BaseScene {
  type: "quiz";
  data: {
    question: string;
    options: string[];
    answer: string;
    explanation: string;
  };
}

export interface HighlightScene extends BaseScene {
  type: "highlight";
  data: { text: string; emphasis?: string };
}

export interface SummaryScene extends BaseScene {
  type: "summary";
  data: { heading: string; points: string[] };
}

export type Scene =
  | TitleScene
  | BulletScene
  | DefinitionScene
  | StepsScene
  | ComparisonScene
  | TimelineScene
  | ExampleScene
  | QuizScene
  | HighlightScene
  | SummaryScene;

export interface LLMScriptOutput {
  scenes: Scene[];
}

// ── Processed types (after translate + TTS) ──

export interface DialogueClip {
  role: "teacher" | "curious";
  speakerVoice: string;
  speakerLabel?: string;
  speakerColor?: string;
  originalText: string;
  translatedText: string;
  audioUrl: string;
  durationInFrames: number;
}

export interface ProcessedScene {
  type: SceneType;
  data: Record<string, unknown>; // translated visual data
  dialogueClips: DialogueClip[];
  durationInFrames: number;
}

export interface VideoData {
  scenes: ProcessedScene[];
  totalDurationInFrames: number;
  fps: number;
  language: string;
}

// ── Config ──

export const FPS = 30;

export const SUPPORTED_LANGUAGES = [
  { code: "hi-IN", label: "Hindi" },
  { code: "bn-IN", label: "Bengali" },
  { code: "ta-IN", label: "Tamil" },
  { code: "te-IN", label: "Telugu" },
  { code: "gu-IN", label: "Gujarati" },
  { code: "kn-IN", label: "Kannada" },
  { code: "ml-IN", label: "Malayalam" },
  { code: "mr-IN", label: "Marathi" },
  { code: "pa-IN", label: "Punjabi" },
  { code: "od-IN", label: "Odia" },
  { code: "en-IN", label: "English (Indian)" },
] as const;

export type LanguageCode = (typeof SUPPORTED_LANGUAGES)[number]["code"];

export interface VoiceConfig {
  teacher: { speaker: string; color: string; label: string };
  curious: { speaker: string; color: string; label: string };
}

export const DEFAULT_VOICES: VoiceConfig = {
  teacher: { speaker: "gokul", color: "#4CAF50", label: "Teacher" },
  curious: { speaker: "shreya", color: "#9C27B0", label: "Student" },
};
