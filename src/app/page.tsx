"use client";

import { useState, useEffect } from "react";
import { Player } from "@remotion/player";
import { LessonVideo } from "@/remotion/LessonVideo";
import type { VideoData, LanguageCode } from "@/lib/pipeline/types";
import { SUPPORTED_LANGUAGES } from "@/lib/pipeline/types";

const LOADING_MESSAGES = [
  "Consulting the archives...",
  "Drafting the perfect script...",
  "Translating content...",
  "Recording voiceovers in the studio...",
  "Developing the film...",
];

export default function Home() {
  const [topic, setTopic] = useState("");
  const [language, setLanguage] = useState<LanguageCode>("hi-IN");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [videoData, setVideoData] = useState<VideoData | null>(null);
  const [loadingMsgIndex, setLoadingMsgIndex] = useState(0);

  // Cycle loading messages
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading) {
      setLoadingMsgIndex(0);
      interval = setInterval(() => {
        setLoadingMsgIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
      }, 3500);
    }
    return () => clearInterval(interval);
  }, [loading]);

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
    <div className="min-h-screen flex flex-col items-center bg-sky-gradient text-[#fefce8] relative overflow-x-hidden">
      {/* Noise Overlay */}
      <div className="bg-noise" />

      {/* Decorative Cloud/Arch shapes (CSS approximations) */}
      <div className="absolute bottom-0 w-full h-64 bg-gradient-to-t from-[#60a5fa] to-transparent opacity-50 pointer-events-none" />

      {/* Navbar - Minimal & Centered */}
      <header className="w-full pt-8 pb-4 z-10 flex justify-center relative">
        <div className="flex items-center gap-3">
          <div className="bg-[#fefce8] text-blue-700 w-10 h-10 rounded-full flex items-center justify-center font-serif font-bold text-2xl shadow-lg border-2 border-blue-900">
            P
          </div>
          <span className="font-serif text-2xl tracking-wide text-[#fefce8] drop-shadow-sm">
            Paatshala
          </span>
        </div>
      </header>

      <main className="w-full max-w-4xl px-4 py-10 z-10 flex flex-col items-center flex-grow">
        {/* Hero Section */}
        <div className="text-center space-y-4 mb-12 max-w-2xl">
          <h1 className="text-5xl md:text-7xl font-serif text-[#fefce8] leading-[1.1] drop-shadow-md">
            Freshly Baked <br />
            <span className="italic">Video Lessons</span>
          </h1>
          <p className="text-xl md:text-2xl text-blue-100 font-light mt-4 max-w-lg mx-auto leading-relaxed">
            Hot out of the oven, in your language of choice. Served instantly.
          </p>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-800/30 border border-blue-400/30 text-yellow-300 text-sm mt-4 backdrop-blur-sm">
            <span className="w-2 h-2 rounded-full bg-[#fefce8]"></span>
            Powered by Sarvam AI Bulbul v3
          </div>
        </div>

        {/* The "Paper" Interaction Card */}
        <div className="w-full max-w-2xl paper-card rounded-xl p-6 md:p-10 text-blue-900 relative transform transition-transform hover:-translate-y-1 duration-300">
          <div className="flex flex-col gap-8">
            <div className="space-y-3">
              <label className="block font-serif text-2xl md:text-3xl text-blue-900">
                What would you like to learn today?
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Photosynthesis, The Mughal Empire, Gravity..."
                className="w-full px-4 py-4 bg-white border-2 border-blue-200 rounded-lg text-lg text-blue-900 placeholder-blue-300 focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all font-medium"
                onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
                disabled={loading}
              />
            </div>

            <div className="flex flex-col md:flex-row gap-4">
              <div className="md:w-1/3 space-y-2">
                <label className="block font-bold text-sm uppercase tracking-wider text-blue-600">
                  Language
                </label>
                <div className="relative">
                  <select
                    value={language}
                    onChange={(e) =>
                      setLanguage(e.target.value as LanguageCode)
                    }
                    className="w-full appearance-none px-4 py-3 bg-white border-2 border-blue-200 rounded-lg text-blue-900 font-medium focus:outline-none focus:border-blue-600"
                    disabled={loading}
                  >
                    {SUPPORTED_LANGUAGES.map((lang) => (
                      <option key={lang.code} value={lang.code}>
                        {lang.label}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-blue-600">
                    <svg
                      className="h-5 w-5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="md:w-2/3 flex items-end">
                <button
                  onClick={handleGenerate}
                  disabled={loading || !topic.trim()}
                  className="w-full px-6 py-3.5 bg-orange-600 hover:bg-orange-500 text-[#fefce8] text-lg font-bold rounded-lg border-2 border-orange-700 shadow-[4px_4px_0px_0px_rgba(194,65,12,1)] active:shadow-none active:translate-x-1 active:translate-y-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:active:shadow-[4px_4px_0px_0px_rgba(194,65,12,1)] disabled:active:translate-x-0 disabled:active:translate-y-0 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <span className="animate-spin text-2xl">❋</span>
                      <span>Brewing Lesson...</span>
                    </>
                  ) : (
                    <>
                      <span>Generate Video</span>
                      <span className="text-xl">→</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Loading Indicator inside card */}
          {loading && (
            <div className="mt-8 pt-6 border-t-2 border-blue-100 text-center">
              <p className="font-serif text-xl text-blue-800 animate-in fade-in slide-in-from-bottom-2 duration-500 key={loadingMsgIndex}">
                {LOADING_MESSAGES[loadingMsgIndex]}
              </p>
              <div className="flex justify-center gap-1 mt-3">
                <div className="w-2 h-2 rounded-full bg-orange-400 animate-bounce delay-0" />
                <div className="w-2 h-2 rounded-full bg-orange-500 animate-bounce delay-150" />
                <div className="w-2 h-2 rounded-full bg-orange-600 animate-bounce delay-300" />
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mt-6 p-4 bg-red-50 border-2 border-red-200 text-red-700 rounded-lg flex gap-3 items-center">
              <span className="text-2xl">!</span>
              <p className="font-medium">{error}</p>
            </div>
          )}
        </div>

        {/* Result Section */}
        {videoData && (
          <div className="w-full max-w-4xl mt-16 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="text-center mb-6">
              <h2 className="font-serif text-3xl text-[#fefce8] drop-shadow-md">
                Here is your lesson
              </h2>
              <div className="flex justify-center gap-4 mt-2 text-blue-100 text-sm font-medium uppercase tracking-widest">
                <span>{videoData.scenes.length} Scenes</span>
                <span>•</span>
                <span>
                  {Math.round(videoData.totalDurationInFrames / videoData.fps)}{" "}
                  Seconds
                </span>
              </div>
            </div>

            <div className="bg-black rounded-lg overflow-hidden border-4 border-[#fefce8] shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
              <Player
                component={LessonVideo}
                inputProps={{ scenes: videoData.scenes }}
                durationInFrames={videoData.totalDurationInFrames}
                fps={videoData.fps}
                compositionWidth={1280}
                compositionHeight={720}
                controls
                style={{ width: "100%", aspectRatio: "16/9" }}
              />
            </div>

            <div className="mt-8 text-center">
              <button className="px-6 py-2 bg-blue-800/40 hover:bg-blue-800/60 text-[#fefce8] rounded-full text-sm font-medium transition-colors border border-blue-400/30 backdrop-blur-sm">
                Download Video
              </button>
            </div>
          </div>
        )}
      </main>

      <footer className="w-full py-6 text-center text-blue-200 text-sm font-medium relative z-10">
        <p>
          © {new Date().getFullYear()} Paatshala • Made with{" "}
          <span className="text-red-400">♥</span> in India
        </p>
      </footer>
    </div>
  );
}
