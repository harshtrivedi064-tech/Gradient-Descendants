"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";

const INTRO_DURATION_MS = 2750;

export function LoadingScreen() {
  const pathname = usePathname();
  // Start false to match SSR 1:1; #gd-intro-boot-veil holds the dark curtain synchronously until mount
  const [visible, setVisible] = useState(false);
  const [stage, setStage] = useState<1 | 2 | 3>(1);
  const [progress, setProgress] = useState(8);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const completedRef = useRef(false);

  const dismiss = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    delete document.documentElement.dataset.gdIntro;
    setVisible(false);
  }, []);

  // Trigger intro once on initial browser load/refresh (never on client route transitions)
  useEffect(() => {
    if (completedRef.current) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isAdmin = (window.location.pathname || "").startsWith("/admin");
    if (reduced || isAdmin) {
      delete document.documentElement.dataset.gdIntro;
      completedRef.current = true;
      return;
    }
    setVisible(true);
  }, []);

  useEffect(() => {
    if (!visible) return;
    if (pathname?.startsWith("/admin")) {
      dismiss();
      return;
    }

    let cancelled = false;
    let rafId = 0;
    let timelineFrame = 0;
    let mouseX = 0;
    let mouseY = 0;

    // Remove the pre-hydration veil on the next frame once React's z-[100] canvas overlay is painted
    const clearVeilTimer = requestAnimationFrame(() => {
      delete document.documentElement.dataset.gdIntro;
    });

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");

    interface NodePt {
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
      hue: string;
    }

    const nodes: NodePt[] = [];
    const resizeCanvas = () => {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();
    const count = window.innerWidth < 640 ? 28 : 54;
    for (let i = 0; i < count; i++) {
      nodes.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        vx: (Math.random() - 0.5) * 0.65,
        vy: (Math.random() - 0.5) * 0.65,
        r: Math.random() * 1.8 + 0.9,
        hue:
          i % 3 === 0
            ? "56, 189, 248"
            : i % 2 === 0
            ? "168, 85, 247"
            : "99, 102, 241",
      });
    }

    const renderNetwork = () => {
      if (cancelled || !canvas || !ctx) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      const px = mouseX * 14;
      const py = mouseY * 14;

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;

        ctx.beginPath();
        ctx.arc(n.x + px * 0.3, n.y + py * 0.3, n.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${n.hue}, 0.8)`;
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const dx = n.x - m.x;
          const dy = n.y - m.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 135) {
            const alpha = (1 - dist / 135) * 0.28;
            ctx.beginPath();
            ctx.moveTo(n.x + px * 0.3, n.y + py * 0.3);
            ctx.lineTo(m.x + px * 0.3, m.y + py * 0.3);
            ctx.strokeStyle = `rgba(139, 92, 246, ${alpha})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      if (cardRef.current) {
        cardRef.current.style.transform = `perspective(1000px) rotateX(${(
          -mouseY * 4
        ).toFixed(2)}deg) rotateY(${(mouseX * 4).toFixed(2)}deg)`;
      }

      rafId = requestAnimationFrame(renderNetwork);
    };

    const onPointerMove = (e: PointerEvent) => {
      mouseX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      mouseY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === " " || e.key === "Enter") {
        dismiss();
      }
    };

    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    rafId = requestAnimationFrame(renderNetwork);

    const startSynchronizedTimeline = async () => {
      try {
        await Promise.race([
          document.fonts?.ready,
          new Promise((resolve) => setTimeout(resolve, 420)),
        ]);
      } catch {
        // ignore
      }
      if (cancelled) return;

      const startTime = performance.now();
      const tickTimeline = (now: number) => {
        if (cancelled || completedRef.current) return;
        const elapsed = now - startTime;
        const pct = Math.min(
          100,
          Math.round((elapsed / INTRO_DURATION_MS) * 100)
        );
        setProgress(pct);

        if (elapsed > 600 && elapsed <= 1650) {
          setStage(2);
        } else if (elapsed > 1650) {
          setStage(3);
        }

        if (elapsed >= INTRO_DURATION_MS) {
          dismiss();
          return;
        }
        timelineFrame = requestAnimationFrame(tickTimeline);
      };

      timelineFrame = requestAnimationFrame(tickTimeline);
    };

    startSynchronizedTimeline();

    return () => {
      cancelled = true;
      cancelAnimationFrame(clearVeilTimer);
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(timelineFrame);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [dismiss, pathname, visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Gradient Descendants Cinematic Introduction"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            scale: 1.04,
            filter: "blur(8px)",
            transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
          }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#03040a] text-white select-none px-4"
        >
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-85"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 cyber-grid opacity-60"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(139,92,246,0.22),rgba(6,182,212,0.08)_40%,transparent_72%)]"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[22%] left-0 h-[1px] w-56 sm:w-80 bg-gradient-to-r from-transparent via-cyan-400 to-transparent animate-streak-x"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[24%] left-0 h-[1px] w-48 sm:w-72 bg-gradient-to-r from-transparent via-violet-400 to-transparent animate-streak-x"
            style={{ animationDelay: "1.1s" }}
          />

          <div
            ref={cardRef}
            className="relative z-10 flex w-full max-w-2xl flex-col items-center text-center gap-6 transition-transform duration-150 will-change-transform"
          >
            <motion.div
              initial={{ scale: 0.72, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex h-28 w-28 sm:h-32 sm:w-32 items-center justify-center"
            >
              <div className="absolute inset-0 rounded-full border border-violet-500/40 animate-spin-slow" />
              <div className="absolute inset-2 rounded-full border border-dashed border-cyan-400/55 animate-spin-reverse" />
              <div className="absolute -inset-3 rounded-full bg-violet-600/20 blur-2xl animate-pulse" />

              <svg
                viewBox="0 0 120 120"
                className="relative h-20 w-20 sm:h-24 sm:w-24 drop-shadow-[0_0_24px_rgba(56,189,248,0.45)]"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient
                    id="gdIntroStroke"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="#c084fc" />
                    <stop offset="50%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#22d3ee" />
                  </linearGradient>
                </defs>
                <motion.polygon
                  points="60,8 106,34 106,86 60,112 14,86 14,34"
                  fill="rgba(11,16,36,0.85)"
                  stroke="url(#gdIntroStroke)"
                  strokeWidth="2.5"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.9, ease: "easeInOut" }}
                />
                <motion.path
                  d="M36 46 L60 32 L84 46 M36 74 L60 88 L84 74"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="1.6"
                  strokeOpacity="0.65"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.8, delay: 0.25 }}
                />
              </svg>

              <span className="absolute font-display text-2xl sm:text-3xl font-extrabold tracking-widest gradient-text">
                GD
              </span>
            </motion.div>

            <div className="space-y-3">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.15 }}
                className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3.5 py-1 font-mono text-[10px] sm:text-xs uppercase tracking-[0.28em] text-cyan-300"
              >
                <Sparkles className="h-3 w-3" />
                {stage === 1 && "Booting Neural Grid"}
                {stage === 2 && "Synchronizing Innovation Lab"}
                {stage === 3 && "Command Matrix Online"}
              </motion.div>

              <div className="overflow-hidden py-1">
                <motion.h1
                  initial={{ y: "105%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{
                    duration: 0.65,
                    delay: 0.28,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="font-display text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-[0.1em] gradient-text"
                >
                  GRADIENT DESCENDANTS
                </motion.h1>
              </div>

              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: stage >= 2 ? 1 : 0.45, y: 0 }}
                transition={{ duration: 0.55, delay: 0.45 }}
                className="font-mono text-xs sm:text-sm uppercase tracking-[0.22em] text-slate-300 max-w-lg mx-auto"
              >
                &ldquo;We Don&apos;t Follow the Future. We Engineer It.&rdquo;
              </motion.p>
            </div>

            <div className="w-full max-w-xs sm:max-w-sm space-y-3 pt-1">
              <div className="flex items-center justify-between font-mono text-[11px] text-cyan-300">
                <span>SYS.INIT // CORE</span>
                <span>{progress}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden p-[1px]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 via-indigo-400 to-cyan-400 shadow-[0_0_14px_rgba(56,189,248,0.65)] transition-[width] duration-75"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <button
                type="button"
                onClick={dismiss}
                className="mt-2 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 font-mono text-[11px] uppercase tracking-wider text-slate-300 hover:border-cyan-400/50 hover:text-white hover:bg-white/10 transition-all min-h-[38px]"
              >
                Skip Intro
                <ArrowRight className="h-3.5 w-3.5 text-cyan-400" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
