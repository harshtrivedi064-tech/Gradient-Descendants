"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Atom, Cpu, FlaskConical, Shield } from "lucide-react";
import { LabCanvas } from "@/components/three/LabCanvas";

interface ResearchOp {
  id: string;
  slug: string;
  name: string;
  description: string;
  progress: number;
  goals: string[];
}

export function LabClient({ researchOps }: { researchOps: ResearchOp[] }) {
  const [mode, setMode] = useState<"neural" | "cyber" | "quantum">("neural");

  const modeDetails = {
    neural: {
      title: "Applied AI & Coordination Systems",
      desc: "Exploring LLM-assisted triage workflows, intelligent routing heuristics, and decision-support pipelines powering initiatives like SehatSetu.",
      icon: Cpu,
    },
    cyber: {
      title: "IoT & Edge Threat Telemetry",
      desc: "Investigating lightweight anomaly detection, device fingerprinting, and zero-trust communication for constrained IoT networks.",
      icon: Shield,
    },
    quantum: {
      title: "Experimental Systems & WebGL R&D",
      desc: "Prototyping next-generation interactive interfaces, real-time telemetry visualizers, and distributed developer tooling.",
      icon: Atom,
    },
  };

  const active = modeDetails[mode];
  const ActiveIcon = active.icon;

  return (
    <div className="space-y-12">
      {/* Interactive 3D Lab Bench */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-violet-500/35 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {(["neural", "cyber", "quantum"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`rounded-full px-4 py-1.5 font-mono text-xs uppercase tracking-wider transition-all ${
                  mode === m
                    ? "bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-[0_0_20px_rgba(56,189,248,0.4)]"
                    : "border border-white/15 bg-white/5 text-muted hover:text-white"
                }`}
              >
                {m} Track
              </button>
            ))}
          </div>

          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/20 border border-violet-500/35 text-cyan-300">
            <ActiveIcon className="h-6 w-6" />
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-bold gradient-text">
            {active.title}
          </h2>
          <p className="text-sm sm:text-base text-muted leading-relaxed">
            {active.desc}
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-2.5 text-xs font-semibold text-white"
            >
              Explore Applied Builds <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/join"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-xs font-semibold hover:bg-white/10"
            >
              Propose Research Collaboration
            </Link>
          </div>
        </div>

        <div className="h-72 sm:h-80 rounded-2xl border border-violet-500/25 bg-void/80 overflow-hidden relative">
          <span className="pointer-events-none absolute top-3 left-3 z-10 rounded-full border border-cyan-400/30 bg-black/60 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-cyan-300">
            Interactive 3D Topology • {mode} (Drag to Orbit)
          </span>
          <LabCanvas mode={mode} />
        </div>
      </div>

      {/* Research Operations from DB */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-cyan-400 flex items-center gap-1.5">
              <FlaskConical className="h-4 w-4" />
              Active R&amp;D Operations
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
              Research Tracks
            </h2>
          </div>
          <Link
            href="/operations"
            className="text-xs font-mono text-violet-300 hover:text-white"
          >
            Full Operations Control Center
          </Link>
        </div>

        {researchOps.length === 0 ? (
          <div className="glass-panel rounded-2xl p-8 text-center text-sm text-muted">
            No Research operations logged yet. Add one with category RESEARCH in
            the Admin Dashboard.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {researchOps.map((op) => (
              <Link key={op.id} href={`/operations/${op.slug}`}>
                <div className="glass-card rounded-2xl p-6 h-full space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-cyan-300">
                      RESEARCH OPERATION
                    </span>
                    <span className="font-mono text-xs text-violet-300">
                      {op.progress}%
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold">{op.name}</h3>
                  <p className="text-sm text-muted leading-relaxed">
                    {op.description}
                  </p>
                  <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-violet-500 to-cyan-400"
                      style={{ width: `${op.progress}%` }}
                    />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
