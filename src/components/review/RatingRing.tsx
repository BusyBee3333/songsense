"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface RatingRingProps {
  rating: number; // 0-10
  size?: number;
}

export default function RatingRing({ rating, size = 160 }: RatingRingProps) {
  const [displayRating, setDisplayRating] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setDisplayRating(rating), 100);
    return () => clearTimeout(timer);
  }, [rating]);

  const getColor = (rating: number): string => {
    if (rating < 5) return "#ef4444"; // red
    if (rating < 7) return "#f59e0b"; // yellow
    if (rating < 8.5) return "#10b981"; // green
    return "#8b5cf6"; // purple
  };

  const circumference = 2 * Math.PI * 70;
  const strokeDashoffset = circumference - (displayRating / 10) * circumference;
  const color = getColor(rating);

  return (
    <div className="relative inline-flex items-center justify-center group" style={{ width: size, height: size }}>
      <div className="absolute inset-0 rounded-full opacity-50 group-hover:opacity-100 transition-opacity duration-500" style={{ boxShadow: `0 0 40px ${color}40, 0 0 80px ${color}20` }} />
      <svg className="transform -rotate-90 relative z-10" width={size} height={size}>
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r="70"
          stroke="currentColor"
          strokeWidth="12"
          fill="none"
          className="text-bg-secondary"
        />
        {/* Animated rating circle */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r="70"
          stroke={color}
          strokeWidth="12"
          fill="none"
          strokeLinecap="round"
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          style={{
            strokeDasharray: circumference,
            filter: `drop-shadow(0 0 8px ${color}40)`,
          }}
        />
      </svg>

      {/* Rating number in center */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
        className="absolute inset-0 flex flex-col items-center justify-center"
      >
        <span className="text-5xl font-bold" style={{ color }}>
          {displayRating.toFixed(1)}
        </span>
        <span className="text-sm text-text-muted">/ 10</span>
      </motion.div>
    </div>
  );
}
