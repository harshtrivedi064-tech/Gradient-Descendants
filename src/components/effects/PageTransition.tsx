"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";

const ROUTE_TITLES: Record<string, string> = {
  "/": "COMMAND HOME",
  "/about": "ORGANIZATION BLUEPRINT",
  "/founders": "FOUNDER MATRIX",
  "/team": "TEAM DIRECTORY",
  "/operations": "OPERATIONS CONTROL",
  "/operations/upcoming": "UPCOMING OPERATIONS",
  "/operations/past": "PAST OPERATIONS",
  "/hackathons": "HACKATHON ARCHIVE",
  "/events": "EVENTS & SPRINTS",
  "/projects": "PROJECT SHOWCASE",
  "/innovation-lab": "INNOVATION LAB",
  "/achievements": "VERIFIED ACHIEVEMENTS",
  "/gallery": "MEDIA GALLERY",
  "/join": "RECRUITMENT PORTAL",
  "/contact": "DIRECT DISPATCH",
  "/blog": "ANNOUNCEMENTS & LOGS",
  "/admin": "COMMAND CONSOLE",
};

export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const prevPathRef = useRef<string | null>(null);
  const [transitioning, setTransitioning] = useState(false);

  useEffect(() => {
    if (prevPathRef.current === null) {
      prevPathRef.current = pathname;
      return;
    }
    if (prevPathRef.current === pathname) return;
    prevPathRef.current = pathname;

    // Smooth scroll restoration on route change
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    setTransitioning(true);
    const timer = setTimeout(() => {
      setTransitioning(false);
    }, 420);

    return () => clearTimeout(timer);
  }, [pathname]);

  const matchedLabel =
    ROUTE_TITLES[pathname] ||
    pathname
      .split("/")
      .filter(Boolean)
      .slice(-1)[0]
      ?.replace(/-/g, " ")
      .toUpperCase() ||
    "GRADIENT DESCENDANTS";

  return (
    <>
      <AnimatePresence>
        {transitioning && (
          <motion.div
            key={`sweep-${pathname}`}
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="pointer-events-none fixed inset-0 z-[75] flex flex-col items-center justify-center bg-[#03040a]/75 backdrop-blur-md"
          >
            {/* Top precision route loader bar */}
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="fixed top-0 left-0 right-0 h-[3px] origin-left bg-gradient-to-r from-violet-500 via-fuchsia-400 to-cyan-400 shadow-[0_0_16px_rgba(56,189,248,0.8)]"
            />
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24 }}
              className="glass-panel rounded-2xl border border-cyan-400/35 px-6 py-3.5 text-center shadow-[0_0_40px_rgba(139,92,246,0.3)]"
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.35em] text-cyan-300">
                GD // SECTOR TRANSITION
              </p>
              <p className="font-display text-sm sm:text-base font-extrabold tracking-widest gradient-text mt-1">
                {matchedLabel}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="min-h-screen"
      >
        {children}
      </motion.div>
    </>
  );
}
