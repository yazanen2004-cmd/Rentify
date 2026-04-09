"use client";

import { useEffect, useState } from "react";

interface SuccessModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle: string;
  buttonText: string;
}

export default function SuccessModal({ open, onClose, title, subtitle, buttonText }: SuccessModalProps) {
  const [stage, setStage] = useState(0);
  const [confetti, setConfetti] = useState<{ x: number; y: number; size: number; color: string; delay: number; rotation: number }[]>([]);

  useEffect(() => {
    if (open) {
      setStage(1);
      const t1 = setTimeout(() => setStage(2), 150);
      const t2 = setTimeout(() => setStage(3), 500);
      const t3 = setTimeout(() => setStage(4), 1100);
      const t4 = setTimeout(() => setStage(5), 1500);

      // Generate confetti particles
      const colors = ["#FF385C", "#ba0036", "#FF6B8A", "#FFB8C6", "#fff", "#ffd700", "#ff6b6b"];
      const particles = Array.from({ length: 40 }, () => ({
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 8 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        delay: Math.random() * 0.8,
        rotation: Math.random() * 360,
      }));
      setConfetti(particles);

      return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
    } else {
      setStage(0);
      setConfetti([]);
    }
  }, [open]);

  if (!open && stage === 0) return null;

  return (
    <div
      className={`fixed inset-0 z-[150] flex items-center justify-center p-4 transition-all duration-500 ${
        stage >= 1 ? "bg-black/60 backdrop-blur-md" : "bg-transparent pointer-events-none"
      }`}
    >
      {/* Main card */}
      <div
        className={`relative bg-white rounded-[2rem] shadow-2xl w-full max-w-md overflow-hidden transition-all duration-700 ease-out ${
          stage >= 2 ? "opacity-100 scale-100" : "opacity-0 scale-50"
        }`}
        style={{ boxShadow: stage >= 2 ? "0 30px 80px rgba(186,0,54,0.25), 0 0 0 1px rgba(186,0,54,0.08)" : undefined }}
      >
        {/* Top gradient section */}
        <div className="relative h-56 overflow-hidden" style={{ background: "linear-gradient(135deg, #1a1a2e 0%, #16213e 40%, #0f3460 70%, #ba0036 100%)" }}>
          {/* Animated glow orbs */}
          <div
            className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-1000 ease-out ${
              stage >= 3 ? "w-80 h-80 opacity-100" : "w-0 h-0 opacity-0"
            }`}
            style={{ background: "radial-gradient(circle, rgba(255,56,92,0.3) 0%, transparent 70%)" }}
          />
          <div
            className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-1000 ease-out delay-200 ${
              stage >= 3 ? "w-52 h-52 opacity-100" : "w-0 h-0 opacity-0"
            }`}
            style={{ background: "radial-gradient(circle, rgba(255,56,92,0.2) 0%, transparent 70%)" }}
          />

          {/* Confetti particles */}
          {stage >= 3 && confetti.map((p, i) => (
            <div
              key={i}
              className="absolute animate-confetti-fall"
              style={{
                left: `${p.x}%`,
                top: `-10%`,
                width: p.size,
                height: p.size,
                backgroundColor: p.color,
                borderRadius: Math.random() > 0.5 ? "50%" : "2px",
                animationDelay: `${p.delay}s`,
                transform: `rotate(${p.rotation}deg)`,
                opacity: 0.9,
              }}
            />
          ))}

          {/* Main icon container */}
          <div className="absolute inset-0 flex items-center justify-center">
            {/* Outer ring pulse */}
            <div
              className={`absolute rounded-full border-2 border-white/20 transition-all duration-700 ${
                stage >= 3 ? "w-36 h-36 opacity-100 animate-pulse-ring" : "w-0 h-0 opacity-0"
              }`}
            />

            {/* Icon circle */}
            <div
              className={`relative w-28 h-28 rounded-full flex items-center justify-center transition-all duration-600 ${
                stage >= 3 ? "opacity-100 scale-100" : "opacity-0 scale-0"
              }`}
              style={{
                background: "linear-gradient(135deg, #FF385C, #ba0036)",
                boxShadow: "0 8px 32px rgba(255,56,92,0.5), inset 0 1px 0 rgba(255,255,255,0.2)",
              }}
            >
              {/* Animated checkmark */}
              <svg
                className="w-14 h-14 text-white"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path
                  d="M4 12l5 5L20 7"
                  style={{
                    strokeDasharray: 30,
                    strokeDashoffset: stage >= 3 ? 0 : 30,
                    transition: "stroke-dashoffset 0.6s cubic-bezier(0.65, 0, 0.35, 1) 0.4s",
                  }}
                />
              </svg>

              {/* Shimmer effect */}
              <div
                className={`absolute inset-0 rounded-full overflow-hidden ${stage >= 4 ? "animate-shimmer" : ""}`}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full animate-shimmer-slide" />
              </div>
            </div>
          </div>

          {/* Floating icons */}
          <div className={`absolute bottom-4 left-6 transition-all duration-700 delay-700 ${stage >= 4 ? "opacity-50 translate-y-0" : "opacity-0 translate-y-6"}`}>
            <span className="material-symbols-outlined text-white/60 text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>home</span>
          </div>
          <div className={`absolute top-4 right-6 transition-all duration-700 delay-500 ${stage >= 4 ? "opacity-40 translate-y-0" : "opacity-0 -translate-y-6"}`}>
            <span className="material-symbols-outlined text-white/50 text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>favorite</span>
          </div>
          <div className={`absolute bottom-6 right-10 transition-all duration-700 delay-600 ${stage >= 4 ? "opacity-30 translate-y-0" : "opacity-0 translate-y-6"}`}>
            <span className="material-symbols-outlined text-white/40 text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
          </div>
          <div className={`absolute top-6 left-10 transition-all duration-700 delay-800 ${stage >= 4 ? "opacity-30 translate-y-0" : "opacity-0 -translate-y-6"}`}>
            <span className="material-symbols-outlined text-white/40 text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>location_on</span>
          </div>
        </div>

        {/* Content */}
        <div className={`px-8 pt-8 pb-8 text-center transition-all duration-600 ${stage >= 5 ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
          <h3 className="text-2xl font-extrabold text-zinc-900 mb-3" style={{ fontFamily: "var(--font-headline)" }}>
            {title}
          </h3>
          <p className="text-sm text-zinc-500 mb-8 leading-relaxed max-w-xs mx-auto">
            {subtitle}
          </p>

          <button
            onClick={onClose}
            className="w-full py-4 rounded-2xl font-bold text-base text-white transition-all active:scale-[0.97] hover:shadow-xl"
            style={{
              background: "linear-gradient(135deg, #FF385C, #ba0036)",
              boxShadow: "0 6px 24px rgba(186,0,54,0.35)",
              fontFamily: "var(--font-headline)",
            }}
          >
            <span className="flex items-center justify-center gap-2">
              <span className="material-symbols-outlined text-lg">arrow_forward</span>
              {buttonText}
            </span>
          </button>
        </div>
      </div>

      <style jsx global>{`
        @keyframes confetti-fall {
          0% { transform: translateY(0) rotate(0deg); opacity: 1; }
          100% { transform: translateY(280px) rotate(720deg); opacity: 0; }
        }
        .animate-confetti-fall {
          animation: confetti-fall 2.5s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
        }
        @keyframes pulse-ring {
          0%, 100% { transform: scale(1); opacity: 0.2; }
          50% { transform: scale(1.15); opacity: 0.4; }
        }
        .animate-pulse-ring {
          animation: pulse-ring 2s ease-in-out infinite;
        }
        @keyframes shimmer-slide {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
        .animate-shimmer-slide {
          animation: shimmer-slide 2s ease-in-out infinite 1.5s;
        }
      `}</style>
    </div>
  );
}
