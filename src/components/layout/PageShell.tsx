"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export function PageShell({
  badge,
  title,
  subtitle,
  children,
  actions,
  className,
}: {
  badge?: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.main
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className={cn("relative min-h-screen pt-28 pb-16", className)}
    >
      {/* Subtle Ambient Page Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-violet-600/15 blur-[140px]" />
        <div className="absolute top-1/3 right-1/6 h-80 w-80 rounded-full bg-blue-600/15 blur-[140px]" />
        <div className="absolute inset-0 cyber-grid opacity-40" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="max-w-3xl space-y-3">
            {badge && (
              <span className="inline-flex items-center gap-2 rounded-full border border-violet-500/35 bg-violet-500/10 px-3.5 py-1 font-mono text-[11px] uppercase tracking-[0.25em] text-violet-300">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse" />
                {badge}
              </span>
            )}
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight gradient-text">
              {title}
            </h1>
            {subtitle && (
              <p className="text-base sm:text-lg text-muted leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>
          {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
        </div>

        {children}
      </div>
    </motion.main>
  );
}
