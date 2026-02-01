"use client";

import { motion } from "framer-motion";

interface GradientButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  loading?: boolean;
  type?: "button" | "submit" | "reset";
  className?: string;
}

export default function GradientButton({
  children,
  onClick,
  disabled = false,
  loading = false,
  type = "button",
  className = "",
}: GradientButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      whileHover={isDisabled ? {} : { scale: 1.02 }}
      whileTap={isDisabled ? {} : { scale: 0.98 }}
      className={`
        relative px-8 py-4 rounded-xl font-semibold text-white overflow-hidden
        bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500
        transition-all duration-200
        ${isDisabled ? "opacity-50 cursor-not-allowed" : "hover:shadow-lg hover:shadow-purple-500/50"}
        ${className}
      `}
    >
      {!isDisabled && (
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
      )}
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500">
          <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        </div>
      )}
      <span className={`relative z-10 ${loading ? "invisible" : ""}`}>{children}</span>
    </motion.button>
  );
}
