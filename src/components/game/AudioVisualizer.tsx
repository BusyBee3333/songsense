"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

type VisualizerMode = "waveform" | "circular" | "particles";

export default function AudioVisualizer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<VisualizerMode>("waveform");
  const animationRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas size
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
    };
    resize();
    window.addEventListener("resize", resize);

    // Generate procedural audio-like data
    const barCount = 64;
    const bars = Array(barCount).fill(0).map(() => Math.random() * 100);
    const particles = Array(100).fill(0).map(() => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 2,
      vy: (Math.random() - 0.5) * 2,
      size: Math.random() * 3 + 1,
    }));

    let time = 0;

    const animate = () => {
      const rect = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);
      time += 0.05;

      // Update bars with smooth animation
      bars.forEach((_, i) => {
        bars[i] += (Math.sin(time + i * 0.2) * 5 + Math.random() * 10 - 5);
        bars[i] = Math.max(5, Math.min(100, bars[i]));
      });

      if (mode === "waveform") {
        drawWaveform(ctx, bars, rect.width, rect.height);
      } else if (mode === "circular") {
        drawCircular(ctx, bars, rect.width, rect.height);
      } else {
        drawParticles(ctx, particles, bars, rect.width, rect.height);
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener("resize", resize);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [mode]);

  const drawWaveform = (ctx: CanvasRenderingContext2D, bars: number[], width: number, height: number) => {
    const barWidth = width / bars.length;
    const gradient = ctx.createLinearGradient(0, height, 0, 0);
    gradient.addColorStop(0, "#8b5cf6");
    gradient.addColorStop(0.5, "#ec4899");
    gradient.addColorStop(1, "#f59e0b");

    bars.forEach((value, i) => {
      const barHeight = (value / 100) * height * 0.8;
      const x = i * barWidth;
      const y = height - barHeight;

      ctx.fillStyle = gradient;
      ctx.fillRect(x, y, barWidth - 2, barHeight);

      // Glow effect
      ctx.shadowBlur = 15;
      ctx.shadowColor = "#8b5cf6";
      ctx.fillRect(x, y, barWidth - 2, barHeight);
      ctx.shadowBlur = 0;
    });
  };

  const drawCircular = (ctx: CanvasRenderingContext2D, bars: number[], width: number, height: number) => {
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) * 0.25;

    bars.forEach((value, i) => {
      const angle = (i / bars.length) * Math.PI * 2 - Math.PI / 2;
      const barHeight = (value / 100) * radius;
      
      const x1 = centerX + Math.cos(angle) * radius;
      const y1 = centerY + Math.sin(angle) * radius;
      const x2 = centerX + Math.cos(angle) * (radius + barHeight);
      const y2 = centerY + Math.sin(angle) * (radius + barHeight);

      const gradient = ctx.createLinearGradient(x1, y1, x2, y2);
      gradient.addColorStop(0, "#8b5cf6");
      gradient.addColorStop(1, "#ec4899");

      ctx.strokeStyle = gradient;
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.shadowBlur = 10;
      ctx.shadowColor = "#8b5cf6";
      
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    });
    
    ctx.shadowBlur = 0;
  };

  const drawParticles = (ctx: CanvasRenderingContext2D, particles: any[], bars: number[], width: number, height: number) => {
    const avgBar = bars.reduce((a, b) => a + b, 0) / bars.length;

    particles.forEach((p) => {
      // Update position
      p.x += p.vx * (avgBar / 50);
      p.y += p.vy * (avgBar / 50);

      // Wrap around edges
      if (p.x < 0) p.x = width;
      if (p.x > width) p.x = 0;
      if (p.y < 0) p.y = height;
      if (p.y > height) p.y = 0;

      // Draw particle
      const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 3);
      gradient.addColorStop(0, "#ec4899");
      gradient.addColorStop(1, "transparent");

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });
  };

  const modes: { value: VisualizerMode; label: string; icon: string }[] = [
    { value: "waveform", label: "Waveform", icon: "▁▃▅▇" },
    { value: "circular", label: "Radial", icon: "◉" },
    { value: "particles", label: "Particles", icon: "✦" },
  ];

  return (
    <div className="relative w-full h-[400px] bg-bg-card rounded-2xl border border-border overflow-hidden backdrop-blur-sm group">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{ filter: "blur(0.5px)" }}
      />

      {/* Mode selector */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 bg-bg-secondary/90 backdrop-blur-md rounded-full p-2 border border-border shadow-lg">
        {modes.map((m) => (
          <motion.button
            key={m.value}
            onClick={() => setMode(m.value)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`
              px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200
              ${mode === m.value 
                ? "bg-purple-600 text-white shadow-lg shadow-purple-500/50" 
                : "text-text-secondary hover:bg-bg-card hover:text-text-primary"
              }
            `}
          >
            <span className="mr-2">{m.icon}</span>
            {m.label}
          </motion.button>
        ))}
      </div>

      {/* Ambient glow */}
      <div className="absolute inset-0 bg-gradient-to-t from-purple-600/10 via-transparent to-pink-600/10 pointer-events-none opacity-50 group-hover:opacity-100 transition-opacity duration-500" />
    </div>
  );
}
