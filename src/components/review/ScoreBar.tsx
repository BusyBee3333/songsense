"use client";

import { motion } from "framer-motion";

interface ScoreBarProps {
  label: string;
  score: number; // 0-10
  text: string;
}

export default function ScoreBar({ label, score, text }: ScoreBarProps) {
  const percentage = (score / 10) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="space-y-2"
    >
      <div className="flex justify-between items-center">
        <span className="text-text-primary font-semibold">{label}</span>
        <span className="text-purple-400 font-bold">{score.toFixed(1)}</span>
      </div>
      
      <div className="relative w-full h-3 bg-bg-secondary rounded-full overflow-hidden shadow-inner">
        <motion.div
          initial={{ width: 0 }}
          whileInView={{ width: `${percentage}%` }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500 rounded-full"
          style={{
            boxShadow: "0 0 12px rgba(139, 92, 246, 0.6), 0 0 24px rgba(236, 72, 153, 0.3)",
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent rounded-full" />
        </motion.div>
      </div>
      
      <p className="text-sm text-text-secondary">{text}</p>
    </motion.div>
  );
}
