import { translateText } from "@/lib/sarvam/translate";
import { textToSpeech, getWavDuration } from "@/lib/sarvam/tts";
import { generateScript } from "@/lib/llm/generate-script";
import type {
  Scene,
  ProcessedScene,
  DialogueClip,
  VideoData,
  LanguageCode,
  VoiceConfig,
} from "./types";
import { FPS, DEFAULT_VOICES } from "./types";

/**
 * Extract all translatable visual text strings from a scene's data.
 * Returns [key-path, value] pairs for reconstruction.
 */
function extractVisualTexts(scene: Scene): string[] {
  const texts: string[] = [];
  const data = scene.data as Record<string, unknown>;

  if ("title" in data) texts.push(data.title as string);
  if ("subtitle" in data) texts.push(data.subtitle as string);
  if ("heading" in data) texts.push(data.heading as string);
  if ("term" in data) texts.push(data.term as string);
  if ("definition" in data) texts.push(data.definition as string);
  if ("etymology" in data && data.etymology) texts.push(data.etymology as string);
  if ("text" in data) texts.push(data.text as string);
  if ("emphasis" in data && data.emphasis) texts.push(data.emphasis as string);

  // Array fields
  if ("items" in data && Array.isArray(data.items)) {
    for (const item of data.items) {
      texts.push((item as { text: string }).text);
    }
  }
  if ("steps" in data && Array.isArray(data.steps)) {
    for (const step of data.steps) {
      texts.push(step as string);
    }
  }
  if ("points" in data && Array.isArray(data.points)) {
    for (const point of data.points) {
      texts.push(point as string);
    }
  }

  // Comparison left/right
  if ("left" in data) {
    const left = data.left as { label: string; points: string[] };
    texts.push(left.label);
    texts.push(...left.points);
  }
  if ("right" in data) {
    const right = data.right as { label: string; points: string[] };
    texts.push(right.label);
    texts.push(...right.points);
  }

  return texts;
}

/**
 * Rebuild scene data with translated strings.
 * Consumes from the translations array in order.
 */
function rebuildDataWithTranslations(
  scene: Scene,
  translations: string[],
  offset: { idx: number }
): Record<string, unknown> {
  const take = () => translations[offset.idx++];
  const data = JSON.parse(JSON.stringify(scene.data)); // deep clone

  if ("title" in data) data.title = take();
  if ("subtitle" in data) data.subtitle = take();
  if ("heading" in data) data.heading = take();
  if ("term" in data) data.term = take();
  if ("definition" in data) data.definition = take();
  if ("etymology" in data && data.etymology) data.etymology = take();
  if ("text" in data) data.text = take();
  if ("emphasis" in data && data.emphasis) data.emphasis = take();

  if ("items" in data && Array.isArray(data.items)) {
    for (const item of data.items) {
      item.text = take();
    }
  }
  if ("steps" in data && Array.isArray(data.steps)) {
    data.steps = data.steps.map(() => take());
  }
  if ("points" in data && Array.isArray(data.points)) {
    data.points = data.points.map(() => take());
  }

  if ("left" in data) {
    data.left.label = take();
    data.left.points = data.left.points.map(() => take());
  }
  if ("right" in data) {
    data.right.label = take();
    data.right.points = data.right.points.map(() => take());
  }

  return data;
}

/**
 * Full pipeline: topic → LLM script → translate → TTS → ProcessedScene[]
 */
export async function processTopicToScenes(
  topic: string,
  language: LanguageCode,
  voices: VoiceConfig = DEFAULT_VOICES
): Promise<VideoData> {
  // Step 1: Generate script
  console.log("[pipeline] Generating script...");
  const script = await generateScript(topic);
  console.log(`[pipeline] Generated ${script.scenes.length} scenes`);

  // Step 2: Collect all translatable text
  const allDialogueTexts: string[] = [];
  const allVisualTexts: string[] = [];

  for (const scene of script.scenes) {
    for (const line of scene.dialogue) {
      allDialogueTexts.push(line.text);
    }
    allVisualTexts.push(...extractVisualTexts(scene));
  }

  // Step 3: Translate everything in parallel
  console.log(
    `[pipeline] Translating ${allDialogueTexts.length} dialogue lines + ${allVisualTexts.length} visual texts to ${language}...`
  );
  const [translatedDialogue, translatedVisuals] = await Promise.all([
    Promise.all(
      allDialogueTexts.map((text) => translateText(text, language))
    ),
    Promise.all(
      allVisualTexts.map((text) =>
        translateText(text, language, { mode: "formal" })
      )
    ),
  ]);

  // Step 4: Generate TTS for each dialogue line and assemble scenes
  console.log("[pipeline] Generating TTS audio...");

  let dialogueIdx = 0;
  const visualOffset = { idx: 0 };
  const processedScenes: ProcessedScene[] = [];

  for (let i = 0; i < script.scenes.length; i++) {
    const scene = script.scenes[i];
    const translatedData = rebuildDataWithTranslations(
      scene,
      translatedVisuals,
      visualOffset
    );

    // Generate TTS for each dialogue line in parallel
    const clipPromises = scene.dialogue.map(async (line, j) => {
      const translatedText = translatedDialogue[dialogueIdx + j];
      const voice =
        line.speaker === "teacher" ? voices.teacher : voices.curious;

      const { audioBase64, audioBuffer } = await textToSpeech(
        translatedText,
        language,
        voice.speaker
      );

      // Calculate duration
      const durationSec = getWavDuration(audioBuffer);
      const durationInFrames = Math.ceil(durationSec * FPS);

      const clip: DialogueClip = {
        role: line.speaker,
        speakerVoice: voice.speaker,
        originalText: line.text,
        translatedText,
        audioUrl: `data:audio/wav;base64,${audioBase64}`,
        durationInFrames,
      };

      return clip;
    });

    const dialogueClips = await Promise.all(clipPromises);
    dialogueIdx += scene.dialogue.length;

    const totalDuration = dialogueClips.reduce(
      (sum, c) => sum + c.durationInFrames,
      0
    );

    processedScenes.push({
      type: scene.type,
      data: translatedData,
      dialogueClips,
      durationInFrames: totalDuration,
    });

    console.log(
      `[pipeline] Scene ${i + 1}/${script.scenes.length}: ${scene.type} (${(totalDuration / FPS).toFixed(1)}s)`
    );
  }

  const totalDurationInFrames = processedScenes.reduce(
    (sum, s) => sum + s.durationInFrames,
    0
  );

  console.log(
    `[pipeline] Done! Total duration: ${(totalDurationInFrames / FPS).toFixed(1)}s`
  );

  return {
    scenes: processedScenes,
    totalDurationInFrames,
    fps: FPS,
    language,
  };
}
