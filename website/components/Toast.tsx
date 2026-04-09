"use client";

import { useState, useEffect, useCallback, createContext, useContext } from "react";

type ToastType = "success" | "error" | "warning" | "info";

interface Toast {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastContextType {
  showToast: (type: ToastType, message: string) => void;
  showSuccess: (message: string) => void;
  showError: (message: string) => void;
  showWarning: (message: string) => void;
}

const ToastContext = createContext<ToastContextType | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}

const ICONS: Record<ToastType, { icon: string; bg: string; accent: string; border: string }> = {
  success: { icon: "check_circle", bg: "bg-emerald-50", accent: "text-emerald-600", border: "border-emerald-200" },
  error: { icon: "error", bg: "bg-red-50", accent: "text-red-600", border: "border-red-200" },
  warning: { icon: "warning", bg: "bg-amber-50", accent: "text-amber-600", border: "border-amber-200" },
  info: { icon: "info", bg: "bg-blue-50", accent: "text-blue-600", border: "border-blue-200" },
};

function ToastItem({ toast, onRemove }: { toast: Toast; onRemove: () => void }) {
  const [exiting, setExiting] = useState(false);
  const cfg = ICONS[toast.type];

  useEffect(() => {
    const timer = setTimeout(() => {
      setExiting(true);
      setTimeout(onRemove, 300);
    }, 4000);
    return () => clearTimeout(timer);
  }, [onRemove]);

  return (
    <div
      className={`flex items-start gap-3 px-4 py-3.5 rounded-2xl border shadow-lg backdrop-blur-sm max-w-sm w-full transition-all duration-300 ${cfg.bg} ${cfg.border} ${
        exiting ? "opacity-0 translate-x-8" : "opacity-100 translate-x-0"
      }`}
      style={{ animation: exiting ? undefined : "slideInRight 0.4s cubic-bezier(0.16, 1, 0.3, 1)" }}
    >
      <span
        className={`material-symbols-outlined text-xl ${cfg.accent} shrink-0 mt-0.5`}
        style={{ fontVariationSettings: "'FILL' 1" }}
      >
        {cfg.icon}
      </span>
      <p className="text-sm font-medium text-zinc-800 flex-1 leading-snug">{toast.message}</p>
      <button
        onClick={() => { setExiting(true); setTimeout(onRemove, 300); }}
        className="text-zinc-400 hover:text-zinc-600 transition-colors shrink-0"
      >
        <span className="material-symbols-outlined text-base">close</span>
      </button>
    </div>
  );
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((type: ToastType, message: string) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, type, message }]);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const ctx: ToastContextType = {
    showToast,
    showSuccess: (msg) => showToast("success", msg),
    showError: (msg) => showToast("error", msg),
    showWarning: (msg) => showToast("warning", msg),
  };

  return (
    <ToastContext.Provider value={ctx}>
      {children}
      {/* Toast container */}
      <div className="fixed top-4 right-4 z-[200] flex flex-col gap-2.5 pointer-events-none">
        {toasts.map((toast) => (
          <div key={toast.id} className="pointer-events-auto">
            <ToastItem toast={toast} onRemove={() => removeToast(toast.id)} />
          </div>
        ))}
      </div>
      <style jsx global>{`
        @keyframes slideInRight {
          from { opacity: 0; transform: translateX(60px); }
          to { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </ToastContext.Provider>
  );
}
