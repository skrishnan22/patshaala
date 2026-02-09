# Sarvam Educational Video Generator

Generate educational videos in any Indian language. Enter a topic, get a video lesson with AI-narrated voice and synced visuals.

## Core Concept

User enters a topic (e.g., "Photosynthesis for class 8") and selects a language (Hindi, Tamil, etc.). The system:
1. Uses an LLM to generate a structured lesson script in English
2. Translates narration + on-screen text to the target language via Sarvam Translate (Mayura)
3. Generates voice audio via Sarvam TTS (Bulbul v3)
4. Renders a video with synced visuals via Remotion

---

## Tech Stack

| Layer | Tech | Why |
|-------|------|-----|
| Frontend | Next.js + React | Remotion integrates natively with React |
| Video Engine | Remotion `<Player>` | Real-time playback in browser, no server rendering needed |
| LLM | Claude API | Script generation, scene structuring |
| Translation | Sarvam Translate (Mayura v1) | Purpose-built for Indian languages, supports colloquial styles |
| TTS | Sarvam TTS (Bulbul v3) | 11 Indian languages, 30+ voices, natural prosody |
| Hosting | Vercel | No heavy compute needed — video plays client-side |

---

## Architecture

```
User Input (topic + language)
        |
        v
  Next.js API Route
        |
        v
  LLM (Claude) generates structured JSON script
  [{ type: "title", narration: "...", data: {...} }, ...]
        |
        v
  For each scene (parallelized):
    |
    +---> Sarvam Translate API
    |       English narration -> target language
    |       English visual text -> target language
    |
    +---> Sarvam TTS API
    |       Translated text -> base64 audio (WAV)
    |
    +---> Decode audio -> get duration in seconds
    |       duration * fps = durationInFrames
    |
        v
  API returns JSON: { scenes: [...with audio URLs + durations...] }
        |
        v
  Browser renders Remotion <Player>
    <Player
      component={LessonVideo}
      inputProps={{ scenes }}
      durationInFrames={totalDuration}
      fps={30}
      controls
    />
        |
        v
  User hits play. Video plays in real-time in the browser.
  No MP4 encoding. No server rendering. Just React + Audio.

  (MP4 export via client-side renderMediaOnWeb() in v0.2)
```

### Why <Player> instead of SSR rendering

| | SSR Render | `<Player>` (chosen) |
|---|---|---|
| Speed | 30s-2min to produce MP4 | Instant — plays immediately |
| Server | Needs beefy CPU + FFmpeg | No compute needed |
| Queue | Yes, for multiple users | No |
| Cost | High (Lambda/server) | Zero rendering cost |
| Output | MP4 file | Live playback in browser |
| Tradeoff | User gets downloadable file | No download in v0.1 |

For v0.1 the only "rendering" is the Sarvam API calls (translate + TTS). The video itself is just a React component playing live.
```

---

## Audio-Visual Sync Strategy

Sarvam TTS returns base64 audio only (no word-level timestamps, no duration field). Sync approach:

1. **Dialogue-level sync** (v0.1): Each scene has multiple dialogue lines. Each line = one TTS call = one audio clip. We sequence clips within a scene using `<Sequence>`. Visual content animates across the full scene duration. Speaker indicator swaps per dialogue line.
2. **Word-level sync** (v0.2): Pipe TTS audio back through Sarvam STT (which returns word-level `startMs`/`endMs` timestamps) and feed into `@remotion/captions` for karaoke-style subtitles.

### Getting duration from Sarvam's base64 audio

```typescript
// For each dialogue line in each scene:
const audioBuffer = Buffer.from(base64Audio, 'base64');
const audioPath = path.join(publicDir, `scene-${i}-line-${j}.wav`);
fs.writeFileSync(audioPath, audioBuffer);

const durationSec = await getAudioDurationInSeconds(audioUrl);
const durationInFrames = Math.ceil(durationSec * FPS);

// Scene total duration = sum of all dialogue line durations
scene.durationInFrames = scene.dialogueClips.reduce((sum, clip) => sum + clip.durationInFrames, 0);
```

### Remotion composition structure

```tsx
// Top level: scenes play in series
const LessonVideo: React.FC<{ scenes: ProcessedScene[] }> = ({ scenes }) => {
  return (
    <Series>
      {scenes.map((scene, i) => (
        <Series.Sequence durationInFrames={scene.durationInFrames} key={i}>
          {/* Visual content spans full scene */}
          <SceneRenderer
            type={scene.type}
            data={scene.translatedData}
            durationInFrames={scene.durationInFrames}
            dialogueClips={scene.dialogueClips}
          />
          {/* Audio clips sequenced within scene */}
          <DialogueAudio clips={scene.dialogueClips} />
        </Series.Sequence>
      ))}
    </Series>
  );
};

// Dialogue audio: each line plays in sequence with its own voice
const DialogueAudio: React.FC<{ clips: DialogueClip[] }> = ({ clips }) => {
  let offset = 0;
  return (
    <>
      {clips.map((clip, i) => {
        const from = offset;
        offset += clip.durationInFrames;
        return (
          <Sequence from={from} durationInFrames={clip.durationInFrames} key={i}>
            <Audio src={clip.audioUrl} />
          </Sequence>
        );
      })}
    </>
  );
};

// Speaker indicator: shows who's talking, swaps per dialogue line
const SpeakerIndicator: React.FC<{ clips: DialogueClip[] }> = ({ clips }) => {
  let offset = 0;
  return (
    <>
      {clips.map((clip, i) => {
        const from = offset;
        offset += clip.durationInFrames;
        return (
          <Sequence from={from} durationInFrames={clip.durationInFrames} key={i}>
            <SpeakerBadge name={clip.speakerName} role={clip.role} />
          </Sequence>
        );
      })}
    </>
  );
};
```
```

---

## Translation Pipeline

Sarvam TTS does NOT translate. It only speaks text in the given language. So the pipeline must be:

```
LLM (English script) -> Sarvam Translate (Mayura) -> Sarvam TTS (Bulbul)
```

We must translate BOTH:
- Narration text (what the voice says)
- On-screen text (bullet points, headings, definitions displayed visually)

### Sarvam Translate API details

- Model: `mayura:v1` (or `sarvam-translate` for 22 languages)
- Supports: formal, modern-colloquial, classic-colloquial, code-mixed styles
- We'll use `modern-colloquial` for natural-sounding educational content
- Supports direct Indic-to-Indic (useful later if we want Tamil->Hindi)

---

## LLM Scene Schema

The LLM generates a JSON array of scenes. It picks from a fixed menu of scene types. It never generates code.

### Conversation format

Every scene uses a **dialogue format** — a conversation between two characters:
- **"teacher"**: Explains concepts clearly, uses analogies, encouraging tone
- **"curious"**: Asks natural follow-up questions, expresses confusion, makes connections

This Socratic style serves two purposes:
1. **Better learning**: Questions drive deeper understanding
2. **Sarvam demo**: Showcases multiple Bulbul voices in one video (e.g., Priya as curious student, Shubh as teacher)

### Voice mapping

```typescript
// Configurable per video, defaults:
const VOICE_MAP = {
  teacher: { speaker: "Shubh", color: "#4CAF50", label: "Teacher" },
  curious: { speaker: "Priya", color: "#9C27B0", label: "Student" },
};
```

### Scene types

```typescript
type SceneType = "title" | "bullets" | "definition" | "steps" | "comparison" | "highlight" | "summary";

interface DialogueLine {
  speaker: "teacher" | "curious";
  text: string; // English, max ~300 chars per line for clean TTS
}

interface BaseScene {
  type: SceneType;
  dialogue: DialogueLine[]; // conversation, will be translated
}

interface TitleScene extends BaseScene {
  type: "title";
  data: {
    title: string;
    subtitle: string;
  };
}

interface BulletScene extends BaseScene {
  type: "bullets";
  data: {
    heading: string;
    items: Array<{ text: string; icon?: string }>;
  };
}

interface DefinitionScene extends BaseScene {
  type: "definition";
  data: {
    term: string;
    definition: string;
    etymology?: string;
  };
}

interface StepsScene extends BaseScene {
  type: "steps";
  data: {
    heading: string;
    steps: string[];
  };
}

interface ComparisonScene extends BaseScene {
  type: "comparison";
  data: {
    heading: string;
    left: { label: string; points: string[] };
    right: { label: string; points: string[] };
  };
}

interface HighlightScene extends BaseScene {
  type: "highlight";
  data: {
    text: string;
    emphasis?: string;
  };
}

interface SummaryScene extends BaseScene {
  type: "summary";
  data: {
    heading: string;
    points: string[];
  };
}

// After processing (translate + TTS):
interface DialogueClip {
  role: "teacher" | "curious";
  speakerName: string;       // Sarvam voice name (e.g., "Shubh")
  originalText: string;
  translatedText: string;
  audioUrl: string;
  durationInFrames: number;
}

interface ProcessedScene {
  type: SceneType;
  translatedData: any;       // visual data, translated
  dialogueClips: DialogueClip[];
  durationInFrames: number;  // sum of all clip durations
}
```

### LLM system prompt

```
You are an educational script writer. You write lessons as a natural
conversation between two characters:

- "teacher": A warm, knowledgeable teacher who explains concepts clearly
  using analogies and simple language.
- "curious": An enthusiastic student who asks smart follow-up questions,
  expresses genuine curiosity, and sometimes makes connections to
  everyday life.

The conversation should feel like a real learning dialogue — the student's
questions should naturally lead the teacher to go deeper, and each answer
should spark the next question.

Given a topic and target audience, create a lesson as a sequence of scenes.

Each scene must use one of these types:
- title: Opening slide. The teacher introduces the topic, student expresses
  excitement or curiosity.
- bullets: Key points. Teacher explains each point, student reacts or asks
  about specific items.
- definition: Key term. Student asks "what does X mean?", teacher explains.
- steps: A process. Teacher walks through steps, student asks "why" at
  key moments.
- comparison: Two concepts. Student asks about the difference, teacher
  compares.
- highlight: Surprising fact. Teacher shares it, student reacts with
  genuine surprise.
- summary: Recap. Teacher and student review together, student confirms
  understanding.

Rules:
- Start with "title", end with "summary"
- 5-8 scenes total
- Each dialogue line: 1-2 sentences, under 300 characters (for clean TTS)
- 2-4 dialogue lines per scene
- The conversation should flow naturally — don't force questions where
  a reaction is more natural
- Student should NOT just ask generic questions. Their questions should
  show they're actually thinking about what was said.
- All text in English (translation happens separately)

Return valid JSON: { "scenes": [...] }

Example scene:
{
  "type": "bullets",
  "dialogue": [
    { "speaker": "curious", "text": "So what exactly does a plant need to do photosynthesis?" },
    { "speaker": "teacher", "text": "Three things — sunlight, water from the soil, and carbon dioxide from the air." },
    { "speaker": "curious", "text": "Wait, they use CO2? The stuff we breathe out?" },
    { "speaker": "teacher", "text": "Exactly! What's waste for us is food for them. It's a perfect cycle." }
  ],
  "data": {
    "heading": "Ingredients for Photosynthesis",
    "items": [
      { "text": "Sunlight (energy source)", "icon": "sun" },
      { "text": "Water (from roots)", "icon": "droplet" },
      { "text": "Carbon dioxide (from air)", "icon": "wind" }
    ]
  }
}
```

---

## Remotion Components

### v0.1 (4 components - ship first)

#### 1. TitleScene
- Title text fades in + scales up
- Subtitle slides in from below
- Background gradient based on subject category
- Duration: typically 5-8 seconds

#### 2. BulletScene
- Heading appears immediately
- Bullets fly in one-by-one, evenly spaced across duration
- `framesPerBullet = durationInFrames / items.length`
- Each bullet: fade + slide from left
- Optional icon next to each bullet

#### 3. HighlightScene
- Big centered text
- `emphasis` substring gets color pop + scale animation
- Background pulse or subtle particle effect
- Good for breaking up bullet-heavy sections

#### 4. SummaryScene
- "Key Takeaways" heading
- Checkmark list, items appear with check animation
- Slightly different visual style (darker bg?) to signal "we're wrapping up"

### v0.2 (add 3 more)

#### 5. DefinitionScene
- Term displayed large
- Definition fades in below
- Etymology breaks word apart with color coding

#### 6. StepsScene
- Vertical numbered list with connecting line
- Each step highlights when "active" (time-divided)
- Progress indicator moves down

#### 7. ComparisonScene
- Split screen layout
- Left items slide from left, right items from right
- Alternating reveal for visual rhythm

### Shared components (used across scenes)

- `<Background />` - gradient/solid, themed per subject
- `<AnimatedText />` - text with configurable entrance animation
- `<ProgressBar />` - bottom bar showing overall video progress
- `<LanguageBadge />` - small indicator showing current language
- `<DialogueAudio />` - sequences audio clips within a scene (see composition structure above)
- `<SpeakerIndicator />` - bottom bar showing who's currently speaking
  - Shows speaker name/role with a colored dot
  - Swaps in sync with dialogue clips
  - Color-coded: teacher = green, student = purple
  - Displays translated text as subtitle (what's being spoken)
  - Layout:
    ```
    ┌─────────────────────────────────────────┐
    │                                         │
    │       [Visual content area]             │
    │       bullets / steps / etc.            │
    │                                         │
    ├─────────────────────────────────────────┤
    │ 🟢 Shubh (Teacher)                     │
    │ "पौधे अपना खाना खुद बनाते हैं..."      │
    └─────────────────────────────────────────┘
    ```

---

## Sarvam API Details

### TTS (Bulbul v3)
- Endpoint: POST to Sarvam TTS convert
- Max: 2500 chars per request
- Response: `{ request_id: string, audios: string[] }` (base64 WAV)
- Key params: `text`, `target_language_code`, `speaker`, `pace`, `speech_sample_rate`
- No timestamps or duration in response (must calculate from audio)
- Voices: Shubh (default), Aditya, Ritu, Priya, Neha, Rahul, + 30 more
- Languages: hi-IN, bn-IN, ta-IN, te-IN, gu-IN, kn-IN, ml-IN, mr-IN, pa-IN, od-IN, en-IN

### Translate (Mayura v1)
- Endpoint: POST to Sarvam translate
- Params: `input`, `source_language_code`, `target_language_code`, `mode`
- Modes: formal, modern-colloquial, classic-colloquial, code-mixed
- We use: `modern-colloquial` for narration, `formal` for on-screen terms

### Rate limits / pricing
- Free tier: Rs 1000 credits on signup
- Check current pricing at dashboard.sarvam.ai

---

## Data Flow (detailed)

### Step 1: User submits topic
```
POST /api/generate
{ topic: "Photosynthesis for class 8", language: "hi-IN", voice: "Shubh" }
```

### Step 2: LLM generates script
```typescript
const script = await claude.messages.create({
  model: "claude-sonnet-4-5-20250929",
  system: SCENE_WRITER_PROMPT,
  messages: [{ role: "user", content: `Topic: ${topic}` }]
});
// Returns: { scenes: [...] }
```

### Step 3: Translate all text
```typescript
// Collect ALL translatable strings: dialogue lines + visual text
const textsToTranslate = scenes.flatMap(scene => [
  ...scene.dialogue.map(d => d.text),     // all dialogue lines
  ...extractVisualTexts(scene)             // heading, items, term, etc.
]);

// Parallel translate
const translated = await Promise.all(
  textsToTranslate.map(text =>
    sarvamTranslate({
      input: text,
      source_language_code: "en-IN",
      target_language_code: language,
      mode: "modern-colloquial"
    })
  )
);

// Map translations back to scene structure
const translatedScenes = reconstructScenes(scenes, translated);
```

### Step 4: Generate audio for each dialogue line
```typescript
// Voice mapping
const VOICE_MAP = {
  teacher: "Shubh",
  curious: "Priya",
};

const scenesWithAudio = await Promise.all(
  translatedScenes.map(async (scene, i) => {
    // TTS for each dialogue line (can parallelize within a scene)
    const dialogueClips = await Promise.all(
      scene.dialogue.map(async (line, j) => {
        const { audios } = await sarvamTTS({
          text: line.translatedText,
          target_language_code: language,
          speaker: VOICE_MAP[line.speaker],
          output_audio_codec: "wav",
          speech_sample_rate: "24000"
        });

        // Save audio file
        const audioPath = `scene-${i}-line-${j}.wav`;
        fs.writeFileSync(
          path.join(publicDir, audioPath),
          Buffer.from(audios[0], 'base64')
        );

        // Get duration
        const durationSec = await getAudioDurationInSeconds(audioPath);
        const durationInFrames = Math.ceil(durationSec * FPS);

        return {
          role: line.speaker,
          speakerName: VOICE_MAP[line.speaker],
          originalText: line.text,
          translatedText: line.translatedText,
          audioUrl: audioPath,
          durationInFrames,
        };
      })
    );

    const totalDuration = dialogueClips.reduce((sum, c) => sum + c.durationInFrames, 0);

    return { ...scene, dialogueClips, durationInFrames: totalDuration };
  })
);
```

### Step 5: Return data to client
```typescript
// No server-side rendering! Just return the scene data + audio URLs.
return Response.json({
  scenes: scenesWithAudio, // includes translated text, audio URLs, durationInFrames
  totalDurationInFrames: scenesWithAudio.reduce((sum, s) => sum + s.durationInFrames, 0),
  fps: FPS,
});
```

### Step 6: Client plays video with Remotion Player
```tsx
// No encoding, no MP4, no waiting. Just play.
<Player
  component={LessonVideo}
  inputProps={{ scenes: data.scenes }}
  durationInFrames={data.totalDurationInFrames}
  fps={data.fps}
  compositionWidth={1280}
  compositionHeight={720}
  controls
  style={{ width: '100%' }}
/>
```

---

## Project Structure

```
sarvam-project/
├── src/
│   ├── app/                          # Next.js app router
│   │   ├── page.tsx                  # Home page - topic input form
│   │   ├── api/
│   │   │   └── generate/
│   │   │       └── route.ts          # Main API: topic -> video
│   │   └── video/
│   │       └── [id]/
│   │           └── page.tsx          # Video player/download page
│   │
│   ├── lib/
│   │   ├── sarvam/
│   │   │   ├── translate.ts          # Sarvam Translate API client
│   │   │   └── tts.ts               # Sarvam TTS API client
│   │   ├── llm/
│   │   │   ├── generate-script.ts    # LLM script generation
│   │   │   └── prompts.ts           # System prompts for scene generation
│   │   └── pipeline/
│   │       ├── process-scenes.ts     # Orchestrates translate + TTS + duration
│   │       └── types.ts             # Scene type definitions
│   │
│   └── remotion/
│       ├── index.ts                  # Remotion entry point
│       ├── LessonVideo.tsx           # Root composition (<Series> of scenes)
│       ├── SceneRenderer.tsx         # Switch on scene type -> component
│       ├── scenes/
│       │   ├── TitleScene.tsx
│       │   ├── BulletScene.tsx
│       │   ├── HighlightScene.tsx
│       │   └── SummaryScene.tsx
│       └── components/
│           ├── Background.tsx
│           ├── AnimatedText.tsx
│           ├── ProgressBar.tsx
│           ├── DialogueAudio.tsx     # Sequences audio clips within a scene
│           └── SpeakerIndicator.tsx  # Shows who's talking + subtitle text
│
├── public/
│   └── audio/                        # Generated audio files (gitignored)
│
├── package.json
├── remotion.config.ts
├── tsconfig.json
└── plan.md
```

---

## Implementation Order

### Phase 1: Pipeline without video (prove the chain works)
1. Set up Next.js project with TypeScript
2. Implement Sarvam API clients (translate + TTS)
3. Implement LLM script generation with scene schema
4. Wire up: topic -> script -> translate -> TTS -> audio files
5. Test: enter a topic, get translated audio files for each scene
6. **Milestone: can hear a lesson in Hindi from an English topic input**

### Phase 2: Remotion Player with basic scenes
7. Install `@remotion/player` (NOT full Remotion SSR — just the player)
8. Build TitleScene and BulletScene components
9. Build SceneRenderer + LessonVideo composition
10. Wire audio duration calculation -> durationInFrames
11. Embed `<Player>` in a page, pass scene data as props
12. **Milestone: can watch a synced lesson video in the browser**

### Phase 3: Full UI + more components
13. Build HighlightScene and SummaryScene
14. Add transitions between scenes (fade/slide)
15. Build the web UI (topic input + language selector + Player)
16. Add loading states (show progress as LLM/translate/TTS complete)
17. **Milestone: usable web app end-to-end**

### Phase 4: Enhancements
18. Add word-level captions (Sarvam STT -> @remotion/captions)
19. Add remaining scene types (definition, steps, comparison)
20. Voice selection UI
21. MP4 export via client-side `renderMediaOnWeb()` (experimental)
22. Caching (same topic+language = cached result)
23. If export demand is high: add SSR rendering with queue as premium feature

---

## Open Questions

- **Cost per video**: LLM call + ~8 translate calls + ~8 TTS calls. Need to estimate Sarvam API cost per video.
- **Video resolution**: 1280x720 for v0.1. Player is responsive so can scale. Portrait mode for mobile later.
- **Font support**: Need fonts that render all Indian language scripts properly (Noto Sans covers all).
- **Image/diagram sourcing**: For diagram scenes, where do we source images? Wikipedia commons? Generate with AI?
- **Audio file serving**: Store generated .wav files in /public for Player access, or serve as base64 data URLs? Files are cleaner for caching, data URLs avoid filesystem.
