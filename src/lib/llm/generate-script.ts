import { generateObject, jsonSchema } from "ai";
import { createOpenAI } from "@ai-sdk/openai";
import { SCENE_WRITER_SYSTEM_PROMPT } from "./prompts";
import type { LLMScriptOutput } from "@/lib/pipeline/types";

const openrouter = createOpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
});

const scriptOutputSchema = jsonSchema<LLMScriptOutput>({
  type: "object",
  additionalProperties: false,
  required: ["scenes"],
  properties: {
    scenes: {
      type: "array",
      minItems: 6,
      maxItems: 10,
      items: {
        oneOf: [
          {
            type: "object",
            additionalProperties: false,
            required: ["type", "dialogue", "data"],
            properties: {
              type: { const: "title" },
              dialogue: {
                type: "array",
                minItems: 2,
                maxItems: 4,
                items: {
                  type: "object",
                  additionalProperties: false,
                  required: ["speaker", "text"],
                  properties: {
                    speaker: { enum: ["teacher", "curious"] },
                    text: { type: "string", minLength: 1, maxLength: 300 },
                  },
                },
              },
              data: {
                type: "object",
                additionalProperties: false,
                required: ["title", "subtitle"],
                properties: {
                  title: { type: "string", minLength: 1 },
                  subtitle: { type: "string", minLength: 1 },
                },
              },
            },
          },
          {
            type: "object",
            additionalProperties: false,
            required: ["type", "dialogue", "data"],
            properties: {
              type: { const: "bullets" },
              dialogue: {
                type: "array",
                minItems: 2,
                maxItems: 4,
                items: {
                  type: "object",
                  additionalProperties: false,
                  required: ["speaker", "text"],
                  properties: {
                    speaker: { enum: ["teacher", "curious"] },
                    text: { type: "string", minLength: 1, maxLength: 300 },
                  },
                },
              },
              data: {
                type: "object",
                additionalProperties: false,
                required: ["heading", "items"],
                properties: {
                  heading: { type: "string", minLength: 1 },
                  items: {
                    type: "array",
                    minItems: 2,
                    items: {
                      type: "object",
                      additionalProperties: false,
                      required: ["text"],
                      properties: {
                        text: { type: "string", minLength: 1 },
                        icon: { type: "string" },
                      },
                    },
                  },
                },
              },
            },
          },
          {
            type: "object",
            additionalProperties: false,
            required: ["type", "dialogue", "data"],
            properties: {
              type: { const: "definition" },
              dialogue: {
                type: "array",
                minItems: 2,
                maxItems: 4,
                items: {
                  type: "object",
                  additionalProperties: false,
                  required: ["speaker", "text"],
                  properties: {
                    speaker: { enum: ["teacher", "curious"] },
                    text: { type: "string", minLength: 1, maxLength: 300 },
                  },
                },
              },
              data: {
                type: "object",
                additionalProperties: false,
                required: ["term", "definition"],
                properties: {
                  term: { type: "string", minLength: 1 },
                  definition: { type: "string", minLength: 1 },
                  etymology: { type: "string" },
                },
              },
            },
          },
          {
            type: "object",
            additionalProperties: false,
            required: ["type", "dialogue", "data"],
            properties: {
              type: { const: "steps" },
              dialogue: {
                type: "array",
                minItems: 2,
                maxItems: 4,
                items: {
                  type: "object",
                  additionalProperties: false,
                  required: ["speaker", "text"],
                  properties: {
                    speaker: { enum: ["teacher", "curious"] },
                    text: { type: "string", minLength: 1, maxLength: 300 },
                  },
                },
              },
              data: {
                type: "object",
                additionalProperties: false,
                required: ["heading", "steps"],
                properties: {
                  heading: { type: "string", minLength: 1 },
                  steps: {
                    type: "array",
                    minItems: 2,
                    items: { type: "string", minLength: 1 },
                  },
                },
              },
            },
          },
          {
            type: "object",
            additionalProperties: false,
            required: ["type", "dialogue", "data"],
            properties: {
              type: { const: "comparison" },
              dialogue: {
                type: "array",
                minItems: 2,
                maxItems: 4,
                items: {
                  type: "object",
                  additionalProperties: false,
                  required: ["speaker", "text"],
                  properties: {
                    speaker: { enum: ["teacher", "curious"] },
                    text: { type: "string", minLength: 1, maxLength: 300 },
                  },
                },
              },
              data: {
                type: "object",
                additionalProperties: false,
                required: ["heading", "left", "right"],
                properties: {
                  heading: { type: "string", minLength: 1 },
                  left: {
                    type: "object",
                    additionalProperties: false,
                    required: ["label", "points"],
                    properties: {
                      label: { type: "string", minLength: 1 },
                      points: {
                        type: "array",
                        minItems: 1,
                        items: { type: "string", minLength: 1 },
                      },
                    },
                  },
                  right: {
                    type: "object",
                    additionalProperties: false,
                    required: ["label", "points"],
                    properties: {
                      label: { type: "string", minLength: 1 },
                      points: {
                        type: "array",
                        minItems: 1,
                        items: { type: "string", minLength: 1 },
                      },
                    },
                  },
                },
              },
            },
          },
          {
            type: "object",
            additionalProperties: false,
            required: ["type", "dialogue", "data"],
            properties: {
              type: { const: "timeline" },
              dialogue: {
                type: "array",
                minItems: 2,
                maxItems: 4,
                items: {
                  type: "object",
                  additionalProperties: false,
                  required: ["speaker", "text"],
                  properties: {
                    speaker: { enum: ["teacher", "curious"] },
                    text: { type: "string", minLength: 1, maxLength: 300 },
                  },
                },
              },
              data: {
                type: "object",
                additionalProperties: false,
                required: ["heading", "events"],
                properties: {
                  heading: { type: "string", minLength: 1 },
                  events: {
                    type: "array",
                    minItems: 3,
                    maxItems: 6,
                    items: {
                      type: "object",
                      additionalProperties: false,
                      required: ["label", "detail"],
                      properties: {
                        label: { type: "string", minLength: 1 },
                        detail: { type: "string", minLength: 1 },
                      },
                    },
                  },
                },
              },
            },
          },
          {
            type: "object",
            additionalProperties: false,
            required: ["type", "dialogue", "data"],
            properties: {
              type: { const: "example" },
              dialogue: {
                type: "array",
                minItems: 2,
                maxItems: 4,
                items: {
                  type: "object",
                  additionalProperties: false,
                  required: ["speaker", "text"],
                  properties: {
                    speaker: { enum: ["teacher", "curious"] },
                    text: { type: "string", minLength: 1, maxLength: 300 },
                  },
                },
              },
              data: {
                type: "object",
                additionalProperties: false,
                required: ["heading", "scenario", "explanation"],
                properties: {
                  heading: { type: "string", minLength: 1 },
                  scenario: { type: "string", minLength: 1 },
                  explanation: { type: "string", minLength: 1 },
                  takeaway: { type: "string" },
                },
              },
            },
          },
          {
            type: "object",
            additionalProperties: false,
            required: ["type", "dialogue", "data"],
            properties: {
              type: { const: "quiz" },
              dialogue: {
                type: "array",
                minItems: 2,
                maxItems: 4,
                items: {
                  type: "object",
                  additionalProperties: false,
                  required: ["speaker", "text"],
                  properties: {
                    speaker: { enum: ["teacher", "curious"] },
                    text: { type: "string", minLength: 1, maxLength: 300 },
                  },
                },
              },
              data: {
                type: "object",
                additionalProperties: false,
                required: ["question", "options", "answer", "explanation"],
                properties: {
                  question: { type: "string", minLength: 1 },
                  options: {
                    type: "array",
                    minItems: 3,
                    maxItems: 4,
                    items: { type: "string", minLength: 1 },
                  },
                  answer: { type: "string", minLength: 1 },
                  explanation: { type: "string", minLength: 1 },
                },
              },
            },
          },
          {
            type: "object",
            additionalProperties: false,
            required: ["type", "dialogue", "data"],
            properties: {
              type: { const: "highlight" },
              dialogue: {
                type: "array",
                minItems: 2,
                maxItems: 4,
                items: {
                  type: "object",
                  additionalProperties: false,
                  required: ["speaker", "text"],
                  properties: {
                    speaker: { enum: ["teacher", "curious"] },
                    text: { type: "string", minLength: 1, maxLength: 300 },
                  },
                },
              },
              data: {
                type: "object",
                additionalProperties: false,
                required: ["text"],
                properties: {
                  text: { type: "string", minLength: 1 },
                  emphasis: { type: "string" },
                },
              },
            },
          },
          {
            type: "object",
            additionalProperties: false,
            required: ["type", "dialogue", "data"],
            properties: {
              type: { const: "summary" },
              dialogue: {
                type: "array",
                minItems: 2,
                maxItems: 4,
                items: {
                  type: "object",
                  additionalProperties: false,
                  required: ["speaker", "text"],
                  properties: {
                    speaker: { enum: ["teacher", "curious"] },
                    text: { type: "string", minLength: 1, maxLength: 300 },
                  },
                },
              },
              data: {
                type: "object",
                additionalProperties: false,
                required: ["heading", "points"],
                properties: {
                  heading: { type: "string", minLength: 1 },
                  points: {
                    type: "array",
                    minItems: 2,
                    items: { type: "string", minLength: 1 },
                  },
                },
              },
            },
          },
        ],
      },
    },
  },
});

export async function generateScript(topic: string): Promise<LLMScriptOutput> {
  const { object } = await generateObject({
    model: openrouter("x-ai/grok-4.1-fast"),
    system: SCENE_WRITER_SYSTEM_PROMPT,
    prompt: `Create a lesson on: ${topic}`,
    maxOutputTokens: 4096,
    temperature: 0.2,
    schema: scriptOutputSchema,
    schemaName: "lesson_script",
    schemaDescription:
      "Lesson scenes for a teacher-student educational video script",
  });

  const parsed = object;

  if (!parsed.scenes || !Array.isArray(parsed.scenes)) {
    throw new Error("Invalid script: missing scenes array");
  }
  if (parsed.scenes[0]?.type !== "title") {
    throw new Error("Invalid script: must start with title scene");
  }
  if (parsed.scenes[parsed.scenes.length - 1]?.type !== "summary") {
    throw new Error("Invalid script: must end with summary scene");
  }

  for (const scene of parsed.scenes) {
    if (scene.type !== "quiz") continue;

    const normalizedAnswer = scene.data.answer.trim().toLowerCase();
    const hasMatchingOption = scene.data.options.some(
      (option) => option.trim().toLowerCase() === normalizedAnswer,
    );

    if (!hasMatchingOption) {
      throw new Error("Invalid quiz scene: answer must match one option");
    }
  }

  return parsed;
}
