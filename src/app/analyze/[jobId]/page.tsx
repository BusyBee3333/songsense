"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { motion } from "framer-motion";
import ProgressBar from "@/components/ui/ProgressBar";
import AudioVisualizer from "@/components/game/AudioVisualizer";
import type { AnalysisJob } from "@/lib/types";

export default function AnalyzePage() {
  const router = useRouter();
  const params = useParams();
  const jobId = params.jobId as string;

  const [job, setJob] = useState<AnalysisJob | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    const fetchStatus = async () => {
      try {
        const response = await fetch(`/api/status/${jobId}`);
        if (!response.ok) throw new Error("Failed to fetch status");

        const data: AnalysisJob = await response.json();
        setJob(data);

        if (data.status === "complete") {
          clearInterval(interval);
          setTimeout(() => router.push(`/review/${jobId}`), 1000);
        } else if (data.status === "error") {
          clearInterval(interval);
          setError(data.error || "An error occurred during analysis");
        }
      } catch (err) {
        console.error("Status fetch error:", err);
        setError("Failed to fetch analysis status");
      }
    };

    fetchStatus();
    interval = setInterval(fetchStatus, 2000);

    return () => clearInterval(interval);
  }, [jobId, router]);

  const getStatusMessage = (job: AnalysisJob): string => {
    switch (job.status) {
      case "pending":
        return "⏳ Preparing your analysis...";
      case "downloading":
        return "⬇️ Downloading audio...";
      case "converting":
        return "🔄 Converting to MP3...";
      case "transcribing":
        return job.tracks.length > 1
          ? `🎤 Transcribing lyrics for track ${Math.ceil(job.progress / (100 / job.tracks.length))}...`
          : "🎤 Transcribing lyrics...";
      case "analyzing":
        return "🤖 Analyzing music with AI...";
      case "generating":
        return "✨ Generating your review...";
      case "complete":
        return "✅ Analysis complete! Redirecting...";
      default:
        return "⚙️ Processing...";
    }
  };

  const getEstimatedTime = (job: AnalysisJob): string => {
    const remaining = 100 - job.progress;
    const estimatedMinutes = Math.ceil((remaining / 100) * (job.tracks.length * 2));
    if (estimatedMinutes < 1) return "Less than a minute";
    if (estimatedMinutes === 1) return "About 1 minute";
    return `About ${estimatedMinutes} minutes`;
  };

  if (error) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-bg-card/80 border border-error/30 rounded-2xl p-8 text-center space-y-4 backdrop-blur-xl shadow-xl shadow-error/10"
        >
          <div className="text-6xl">❌</div>
          <h1 className="text-2xl font-bold text-error">Analysis Failed</h1>
          <p className="text-text-secondary">{error}</p>
          <button
            onClick={() => router.push("/")}
            className="mt-6 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-semibold transition-colors"
          >
            Try Again
          </button>
        </motion.div>
      </main>
    );
  }

  if (!job) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto" />
          <p className="text-text-secondary">Loading...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="max-w-4xl w-full space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-3 px-4"
        >
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-500 via-pink-500 to-amber-500 bg-clip-text text-transparent leading-tight">
            Analyzing Your Music
          </h1>
          <p className="text-sm sm:text-base text-text-secondary">
            {job.input.isAlbum ? `${job.tracks.length} tracks` : "Single track"} · Estimated time: {getEstimatedTime(job)}
          </p>
        </motion.div>

        {/* Progress */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-bg-card/80 border border-border rounded-2xl p-8 backdrop-blur-xl shadow-xl"
        >
          <ProgressBar
            progress={job.progress}
            message={getStatusMessage(job)}
          />
        </motion.div>

        {/* Visualizer Game */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="mb-4 text-center">
            <h2 className="text-xl font-semibold text-text-primary mb-2">
              Play with the visualizer while you wait
            </h2>
            <p className="text-text-muted text-sm">Click the buttons to switch visualization modes</p>
          </div>
          <AudioVisualizer />
        </motion.div>
      </div>
    </main>
  );
}
