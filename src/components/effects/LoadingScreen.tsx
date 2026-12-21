"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export function LoadingScreen() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const seen = window.sessionStorage.getItem("gd-boot-seen");
    if (reduced || seen) return;

    setVisible(true);
    const timer = setTimeout(() => {
      window.sessionStorage.setItem("gd-boot-seen", "1");
      setVisible(false);
    }, 1150);

    return () => clearTimeout(timer);
  }, []);

  const dismiss = () => {
    window.sessionStorage.setItem("gd-boot-seen", "1");
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: "easeOut" } }}
          onClick={dismiss}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#03040a] text-white cursor-pointer select-none"
        >
          <div className="relative flex flex-col items-center gap-5 px-6 text-center">
            <motion.div
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4 }}
              className="relative flex h-20 w-20 items-center justify-center rounded-2xl border border-violet-500/40 bg-violet-500/10 shadow-[0_0_50px_rgba(139,92,246,0.4)]"
            >
              <div className="absolute inset-0 rounded-2xl border border-cyan-400/30 animate-ping" />
              <span className="font-display text-2xl font-extrabold tracking-widest bg-gradient-to-r from-violet-300 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
                GD
              </span>
            </motion.div>

            <motion.div
              initial={{ y: 12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.15, duration: 0.4 }}
              className="space-y-1.5"
            >
              <p className="font-mono text-xs uppercase tracking-[0.35em] text-violet-300/90">
                Initializing Command Matrix
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-bold tracking-wider">
                GRADIENT DESCENDANTS
              </h2>
            </motion.div>

            <div className="w-56 h-1 rounded-full bg-white/10 overflow-hidden">
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: "0%" }}
                transition={{ duration: 0.95, ease: "easeInOut" }}
                className="h-full w-full bg-gradient-to-r from-violet-500 via-fuchsia-400 to-cyan-400"
              />
            </div>

            <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
              Click anywhere to skip
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
