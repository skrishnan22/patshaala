import { NextRequest, NextResponse } from "next/server";
import { processTopicToScenes } from "@/lib/pipeline/process-scenes";
import type { LanguageCode } from "@/lib/pipeline/types";

export const maxDuration = 120; // Allow up to 2 min for API calls

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { topic, language } = body as {
      topic: string;
      language: LanguageCode;
    };

    if (!topic || !language) {
      return NextResponse.json(
        { error: "Missing topic or language" },
        { status: 400 }
      );
    }

    const videoData = await processTopicToScenes(topic, language);

    return NextResponse.json(videoData);
  } catch (error) {
    console.error("[api/generate] Error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Unknown error occurred",
      },
      { status: 500 }
    );
  }
}
