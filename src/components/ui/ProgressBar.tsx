"use client";

import { motion } from "framer-motion";

interface ProgressBarProps {
  progress: number; // 0-100
  message: string;
}

export default function ProgressBar({ progress, message }: ProgressBarProps) {
  return (
    <div className="w-full space-y-3">
      <div className="flex justify-between items-center text-sm">
        <motion.p 
          key={message}
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-text-secondary"
        >
          {message}
        </motion.p>
        <span className="font-semibold text-text-primary tabular-nums">{Math.round(progress)}%</span>
      </div>
      <div className="relative w-full h-2 bg-bg-secondary rounded-full overflow-hidden shadow-inner">
        <motion.div
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          style={{
            boxShadow: "0 0 12px rgba(139, 92, 246, 0.6)",
          }}
        >
          <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-r from-transparent to-white/30 animate-pulse" />
          <div className="absolute inset-0 bg-gradient-to-b from-white/20 to-transparent" />
        </motion.div>
      </div>
    </div>
  );
}
