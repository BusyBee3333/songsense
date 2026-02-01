"use client";

export default function FloatingNotes() {
  const notes = ["♪", "♫", "♬", "♩", "𝄞"];
  const colors = ["text-purple-500/10", "text-pink-500/10", "text-amber-500/10"];
  const count = 15;

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {Array.from({ length: count }).map((_, i) => {
        const color = colors[Math.floor(Math.random() * colors.length)];
        return (
          <div
            key={i}
            className={`absolute ${color} animate-float`}
            style={{
              left: `${Math.random() * 100}%`,
              top: `${100 + Math.random() * 20}%`,
              fontSize: `${1 + Math.random() * 2.5}rem`,
              animationDelay: `${Math.random() * 10}s`,
              animationDuration: `${15 + Math.random() * 15}s`,
            }}
          >
            {notes[Math.floor(Math.random() * notes.length)]}
          </div>
        );
      })}
    </div>
  );
}
