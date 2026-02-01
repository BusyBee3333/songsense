"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { TrackReview } from "@/lib/types";

interface TrackCardProps {
  track: TrackReview;
  index: number;
}

export default function TrackCard({ track, index }: TrackCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const getRatingColor = (rating: number): string => {
    if (rating < 5) return "text-red-400 bg-red-500/20 border-red-500/30";
    if (rating < 7) return "text-amber-400 bg-amber-500/20 border-amber-500/30";
    if (rating < 8.5) return "text-green-400 bg-green-500/20 border-green-500/30";
    return "text-purple-400 bg-purple-500/20 border-purple-500/30";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="bg-bg-card/80 border border-border rounded-xl overflow-hidden hover:border-purple-500/30 transition-all duration-300 backdrop-blur-lg shadow-lg hover:shadow-purple-500/10 hover:scale-[1.01]"
    >
      {/* Header (always visible) */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full p-4 sm:p-5 flex items-center justify-between hover:bg-bg-card-hover transition-colors group"
      >
        <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
          <div className="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-bg-secondary text-text-muted font-semibold text-sm sm:text-base flex-shrink-0">
            {track.trackNumber}
          </div>
          <div className="text-left min-w-0 flex-1">
            <h3 className="text-text-primary font-semibold truncate text-sm sm:text-base">{track.title}</h3>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
          <div className={`px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg text-xs sm:text-sm font-bold border ${getRatingColor(track.rating)}`}>
            {track.rating.toFixed(1)}
          </div>
          <motion.div
            animate={{ rotate: isExpanded ? 180 : 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="text-text-muted group-hover:text-purple-400 transition-colors text-sm"
          >
            ▼
          </motion.div>
        </div>
      </button>

      {/* Expanded content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 space-y-4 border-t border-border">
              <div className="pt-4 space-y-3">
                <div>
                  <h4 className="text-purple-400 font-semibold text-sm mb-1">Production</h4>
                  <p className="text-text-secondary text-sm">{track.production}</p>
                </div>

                <div>
                  <h4 className="text-pink-400 font-semibold text-sm mb-1">Lyrics</h4>
                  <p className="text-text-secondary text-sm">{track.lyrics}</p>
                </div>

                <div>
                  <h4 className="text-amber-400 font-semibold text-sm mb-1">Vibe</h4>
                  <p className="text-text-secondary text-sm">{track.vibe}</p>
                </div>

                {track.standoutLines.length > 0 && (
                  <div>
                    <h4 className="text-green-400 font-semibold text-sm mb-2">Standout Lines</h4>
                    <div className="space-y-1">
                      {track.standoutLines.map((line, i) => (
                        <p key={i} className="text-text-secondary text-sm italic pl-3 border-l-2 border-green-500/30">
                          "{line}"
                        </p>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
