"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface UrlInputProps {
  onUrlChange: (url: string) => void;
}

type Platform = "YouTube" | "SoundCloud" | "Spotify" | "Dropbox" | null;

export default function UrlInput({ onUrlChange }: UrlInputProps) {
  const [url, setUrl] = useState("");
  const [platform, setPlatform] = useState<Platform>(null);
  const [isValid, setIsValid] = useState(false);

  const detectPlatform = (url: string): Platform => {
    if (!url) return null;
    if (url.includes("youtube.com") || url.includes("youtu.be")) return "YouTube";
    if (url.includes("soundcloud.com")) return "SoundCloud";
    if (url.includes("spotify.com")) return "Spotify";
    if (url.includes("dropbox.com")) return "Dropbox";
    return null;
  };

  const validateUrl = (url: string): boolean => {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  useEffect(() => {
    const detected = detectPlatform(url);
    setPlatform(detected);
    const valid = validateUrl(url) && detected !== null;
    setIsValid(valid);
    onUrlChange(url);
  }, [url, onUrlChange]);

  const platformEmojis: Record<string, string> = {
    YouTube: "▶️",
    SoundCloud: "🔊",
    Spotify: "🎵",
    Dropbox: "📦",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="relative"
    >
      <div className="relative">
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Or paste a URL (YouTube, SoundCloud, Spotify...)"
          className="
            w-full px-5 py-4 pr-32
            bg-bg-card border border-border
            rounded-xl text-text-primary placeholder:text-text-muted
            focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20
            hover:border-purple-500/30
            transition-all duration-200
            backdrop-blur-sm
          "
        />
        
        <AnimatePresence>
          {platform && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, x: 10 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.8, x: 10 }}
              className={`
                absolute right-3 top-1/2 -translate-y-1/2
                px-3 py-1.5 rounded-lg text-xs font-semibold
                flex items-center gap-2
                ${isValid 
                  ? "bg-purple-500/20 text-purple-300 border border-purple-500/30" 
                  : "bg-text-muted/20 text-text-muted border border-text-muted/30"
                }
              `}
            >
              <span>{platformEmojis[platform]}</span>
              <span>{platform}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {url && !isValid && (
        <motion.p
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-error text-xs mt-2 ml-1"
        >
          Please enter a valid URL
        </motion.p>
      )}
    </motion.div>
  );
}
