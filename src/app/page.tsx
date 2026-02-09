"use client";

import { useState } from "react";
import { Player } from "@remotion/player";
import { LessonVideo } from "@/remotion/LessonVideo";
import type { VideoData, LanguageCode } from "@/lib/pipeline/types";
import { SUPPORTED_LANGUAGES } from "@/lib/pipeline/types";

export default function Home() {
  const [topic, setTopic] = useState("");
  const [language, setLanguage] = useState<LanguageCode>("hi-IN");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [videoData, setVideoData] = useState<VideoData | null>(null);

  const handleGenerate = async () => {
    if (!topic.trim()) return;

    setLoading(true);
    setError(null);
    setVideoData(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, language }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || `HTTP ${res.status}`);
      }

      const data: VideoData = await res.json();
      setVideoData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-col items-center px-4 py-12">
      <div className="w-full max-w-3xl">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold mb-2">Sarvam Learn</h1>
          <p className="text-gray-400 text-lg">
            AI-generated video lessons in Indian languages
          </p>
          <p className="text-gray-600 text-sm mt-1">
            Powered by Sarvam AI Bulbul v3 TTS
          </p>
        </div>

        {/* Input form */}
        <div className="flex flex-col gap-4 mb-8">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Enter a topic... (e.g., Photosynthesis for class 8)"
            className="w-full px-4 py-3 rounded-lg bg-gray-900 border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
            onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
            disabled={loading}
          />

          <div className="flex gap-3">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              className="px-4 py-3 rounded-lg bg-gray-900 border border-gray-700 text-white focus:outline-none focus:border-blue-500"
              disabled={loading}
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>

            <button
              onClick={handleGenerate}
              disabled={loading || !topic.trim()}
              className="flex-1 px-6 py-3 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? "Generating..." : "Generate Lesson"}
            </button>
          </div>
        </div>

        {/* Loading state */}
        {loading && (
          <div className="text-center py-16">
            <div className="inline-block w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-gray-400">
              Generating your lesson... This takes 30-60 seconds.
            </p>
            <p className="text-gray-600 text-sm mt-2">
              Writing script → Translating → Generating voice
            </p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-900/30 border border-red-700 rounded-lg p-4 mb-6">
            <p className="text-red-400">{error}</p>
          </div>
        )}

        {/* Video player */}
        {videoData && (
          <div className="rounded-lg overflow-hidden border border-gray-800">
            <Player
              component={LessonVideo}
              inputProps={{ scenes: videoData.scenes }}
              durationInFrames={videoData.totalDurationInFrames}
              fps={videoData.fps}
              compositionWidth={1280}
              compositionHeight={720}
              controls
              style={{ width: "100%" }}
            />
            <div className="bg-gray-900 px-4 py-3 flex justify-between text-sm text-gray-400">
              <span>
                {Math.round(videoData.totalDurationInFrames / videoData.fps)}s
                {" \u2022 "}
                {videoData.scenes.length} scenes
              </span>
              <span>
                {
                  SUPPORTED_LANGUAGES.find((l) => l.code === videoData.language)
                    ?.label
                }
              </span>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
