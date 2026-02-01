"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import FloatingNotes from "@/components/ui/FloatingNotes";
import DropZone from "@/components/upload/DropZone";
import UrlInput from "@/components/upload/UrlInput";
import GradientButton from "@/components/ui/GradientButton";

export default function Home() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    if (!file && !url) return;

    setLoading(true);

    try {
      const formData = new FormData();
      
      if (file) {
        formData.append("file", file);
      } else if (url) {
        formData.append("url", url);
      }

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Upload failed");

      const data = await response.json();
      router.push(`/analyze/${data.jobId}`);
    } catch (error) {
      console.error("Upload error:", error);
      alert("Failed to start analysis. Please try again.");
      setLoading(false);
    }
  };

  const canAnalyze = (file || url) && !loading;

  return (
    <main className="relative min-h-screen flex items-center justify-center p-6">
      <FloatingNotes />

      <div className="relative z-10 w-full max-w-2xl space-y-12">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center space-y-4"
        >
          <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold leading-tight">
            <span className="bg-gradient-to-r from-purple-500 via-pink-500 to-amber-500 bg-clip-text text-transparent animate-gradient bg-[length:200%_auto]">
              SongSense
            </span>
          </h1>
          <p className="text-lg sm:text-xl text-text-secondary max-w-lg mx-auto px-4">
            Drop a song. Get a review. Play a game while you wait.
          </p>
        </motion.div>

        {/* Upload Section */}
        <div className="space-y-6">
          <DropZone onFileSelect={setFile} />
          
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-bg-primary text-text-muted">OR</span>
            </div>
          </div>

          <UrlInput onUrlChange={setUrl} />

          <GradientButton
            onClick={handleAnalyze}
            disabled={!canAnalyze}
            loading={loading}
            className="w-full text-lg"
          >
            {loading ? "Starting Analysis..." : "Analyze Now"}
          </GradientButton>
        </div>

        {/* Footer */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="text-center text-text-muted text-sm"
        >
          Powered by AI · Free to use
        </motion.footer>
      </div>
    </main>
  );
}
