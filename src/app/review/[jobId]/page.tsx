"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import RatingRing from "@/components/review/RatingRing";
import ScoreBar from "@/components/review/ScoreBar";
import TrackCard from "@/components/review/TrackCard";
import GradientButton from "@/components/ui/GradientButton";
import type { AlbumReview } from "@/lib/types";

export default function ReviewPage() {
  const params = useParams();
  const router = useRouter();
  const jobId = params.jobId as string;

  const [review, setReview] = useState<AlbumReview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchReview = async () => {
      try {
        const response = await fetch(`/api/review/${jobId}`);
        if (!response.ok) throw new Error("Failed to fetch review");

        const data: AlbumReview = await response.json();
        setReview(data);
      } catch (err) {
        console.error("Review fetch error:", err);
        setError("Failed to load review");
      } finally {
        setLoading(false);
      }
    };

    fetchReview();
  }, [jobId]);

  const handleShare = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin mx-auto" />
          <p className="text-text-secondary">Loading review...</p>
        </div>
      </main>
    );
  }

  if (error || !review) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-bg-card/80 border border-error/30 rounded-2xl p-8 text-center space-y-4 backdrop-blur-xl shadow-xl shadow-error/10"
        >
          <div className="text-6xl">❌</div>
          <h1 className="text-2xl font-bold text-error">Review Not Found</h1>
          <p className="text-text-secondary">{error || "This review doesn't exist or has expired."}</p>
          <button
            onClick={() => router.push("/")}
            className="mt-6 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-semibold transition-colors"
          >
            Analyze Something New
          </button>
        </motion.div>
      </main>
    );
  }

  return (
    <main className="min-h-screen py-8 sm:py-12 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto space-y-8 sm:space-y-12">
        {/* Header with overall rating */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-6 px-4"
        >
          <div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-text-primary mb-3 leading-tight">
              {review.title}
            </h1>
            <p className="text-xl sm:text-2xl text-text-secondary">{review.artist}</p>
          </div>

          <div className="flex justify-center">
            <RatingRing rating={review.overallRating} size={180} />
          </div>
        </motion.div>

        {/* Summary scores */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-bg-card/80 border border-border rounded-2xl p-8 space-y-6 backdrop-blur-xl shadow-xl"
        >
          <h2 className="text-2xl font-bold text-text-primary mb-6">Summary</h2>
          <ScoreBar
            label="Cohesion"
            score={review.summary.cohesion.score}
            text={review.summary.cohesion.text}
          />
          <ScoreBar
            label="Production"
            score={review.summary.production.score}
            text={review.summary.production.text}
          />
          <ScoreBar
            label="Lyrics"
            score={review.summary.lyrics.score}
            text={review.summary.lyrics.text}
          />
          <ScoreBar
            label="Emotional Impact"
            score={review.summary.emotionalImpact.score}
            text={review.summary.emotionalImpact.text}
          />
        </motion.div>

        {/* Standout & Skip Tracks */}
        {(review.standoutTracks.length > 0 || review.skipTracks.length > 0) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="grid md:grid-cols-2 gap-6"
          >
            {review.standoutTracks.length > 0 && (
              <div className="bg-bg-card/80 border border-green-500/30 rounded-2xl p-6 backdrop-blur-lg shadow-lg hover:shadow-green-500/20 transition-shadow">
                <h3 className="text-xl font-bold text-green-400 mb-4">⭐ Standout Tracks</h3>
                <ul className="space-y-2">
                  {review.standoutTracks.map((track, i) => (
                    <li key={i} className="text-text-secondary flex items-start gap-2">
                      <span className="text-green-400">•</span>
                      <span>{track}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {review.skipTracks.length > 0 && (
              <div className="bg-bg-card/80 border border-amber-500/30 rounded-2xl p-6 backdrop-blur-lg shadow-lg hover:shadow-amber-500/20 transition-shadow">
                <h3 className="text-xl font-bold text-amber-400 mb-4">⏭️ Skip Tracks</h3>
                <ul className="space-y-2">
                  {review.skipTracks.map((track, i) => (
                    <li key={i} className="text-text-secondary flex items-start gap-2">
                      <span className="text-amber-400">•</span>
                      <span>{track}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </motion.div>
        )}

        {/* Track-by-track */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="space-y-4"
        >
          <h2 className="text-2xl font-bold text-text-primary mb-6">Track-by-Track</h2>
          {review.trackReviews.map((track, i) => (
            <TrackCard key={track.trackNumber} track={track} index={i} />
          ))}
        </motion.div>

        {/* Final thoughts */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-gradient-to-br from-purple-600/20 via-pink-600/20 to-amber-600/20 border border-purple-500/30 rounded-2xl p-8 backdrop-blur-xl shadow-xl"
        >
          <h2 className="text-2xl font-bold text-text-primary mb-4">Final Thoughts</h2>
          <p className="text-text-secondary leading-relaxed">{review.finalThoughts}</p>
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <motion.button
            onClick={handleShare}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-8 py-4 bg-bg-card/80 border border-border hover:border-purple-500/50 rounded-xl font-semibold text-text-primary transition-all backdrop-blur-lg shadow-lg hover:shadow-purple-500/20"
          >
            {copied ? "✓ Copied!" : "🔗 Share Review"}
          </motion.button>
          <GradientButton onClick={() => router.push("/")}>
            🎵 Analyze Another
          </GradientButton>
        </motion.div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="text-center text-text-muted text-sm"
        >
          Generated by SongSense AI · {new Date(review.generatedAt).toLocaleDateString()}
        </motion.div>
      </div>
    </main>
  );
}
