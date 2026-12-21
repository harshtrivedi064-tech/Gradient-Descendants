"use client";

import { useEffect, useState } from "react";

interface TimeParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
}

function calcTime(targetDate: string | Date | null | undefined): TimeParts {
  if (!targetDate) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  const diff = new Date(targetDate).getTime() - Date.now();
  if (Number.isNaN(diff) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, expired: false };
}

export function CountdownTimer({
  targetDate,
  compact = false,
}: {
  targetDate: string | Date | null | undefined;
  compact?: boolean;
}) {
  const [mounted, setMounted] = useState(false);
  const [time, setTime] = useState<TimeParts>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    expired: false,
  });

  useEffect(() => {
    setMounted(true);
    setTime(calcTime(targetDate));
    const timer = setInterval(() => {
      setTime(calcTime(targetDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  if (!targetDate) {
    return (
      <span className="font-mono text-xs uppercase tracking-wider text-muted">
        Schedule TBD
      </span>
    );
  }

  if (mounted && time.expired) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-emerald-300">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
        Launch Window Reached
      </span>
    );
  }

  const units = [
    { label: "D", value: mounted ? time.days : 0 },
    { label: "H", value: mounted ? time.hours : 0 },
    { label: "M", value: mounted ? time.minutes : 0 },
    { label: "S", value: mounted ? time.seconds : 0 },
  ];

  return (
    <div className="flex items-center gap-1.5 sm:gap-2">
      {units.map((u) => (
        <div
          key={u.label}
          className={`flex flex-col items-center justify-center rounded-lg border border-violet-500/25 bg-violet-950/30 ${
            compact ? "px-2 py-1 min-w-[38px]" : "px-3 py-2 min-w-[52px]"
          }`}
        >
          <span
            className={`font-mono font-bold tabular-nums text-violet-200 ${
              compact ? "text-xs" : "text-lg"
            }`}
          >
            {String(u.value).padStart(2, "0")}
          </span>
          <span className="font-mono text-[9px] uppercase tracking-widest text-cyan-400/80">
            {u.label}
          </span>
        </div>
      ))}
    </div>
  );
}
