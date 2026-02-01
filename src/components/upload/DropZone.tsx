"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface DropZoneProps {
  onFileSelect: (file: File) => void;
}

export default function DropZone({ onFileSelect }: DropZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const acceptedTypes = [".mp3", ".wav", ".flac", ".m4a", ".ogg", ".zip"];

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleFile = (file: File) => {
    setSelectedFile(file);
    onFileSelect(file);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`
        relative cursor-pointer rounded-2xl p-12
        border-2 border-dashed transition-all duration-300
        backdrop-blur-sm
        ${isDragging 
          ? "border-purple-500 bg-purple-500/10 scale-[1.02] shadow-lg shadow-purple-500/20" 
          : "border-border bg-bg-card/50 hover:border-purple-500/50 hover:bg-bg-card/80 hover:scale-[1.01] hover:shadow-xl"
        }
      `}
    >
      <input
        ref={inputRef}
        type="file"
        accept={acceptedTypes.join(",")}
        onChange={handleFileInput}
        className="hidden"
      />

      <AnimatePresence mode="wait">
        {selectedFile ? (
          <motion.div
            key="selected"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="text-center space-y-3"
          >
            <div className="text-4xl">🎵</div>
            <div>
              <p className="text-text-primary font-semibold">{selectedFile.name}</p>
              <p className="text-text-secondary text-sm">{formatFileSize(selectedFile.size)}</p>
            </div>
            <p className="text-xs text-text-muted">Click to change file</p>
          </motion.div>
        ) : (
          <motion.div
            key="empty"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="text-center space-y-3"
          >
            <div className="text-5xl">📁</div>
            <div>
              <p className="text-text-primary font-semibold">Drop your music here</p>
              <p className="text-text-secondary text-sm">or click to browse</p>
            </div>
            <p className="text-xs text-text-muted">
              Supports: MP3, WAV, FLAC, M4A, OGG, ZIP
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
