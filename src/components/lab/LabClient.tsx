"use client";

import React, { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowRight,
  Atom,
  Bot,
  Brain,
  Code2,
  Cpu,
  FlaskConical,
  Globe,
  Layers,
  Radar,
  Rocket,
  Shield,
  Sparkles,
  Wifi,
} from "lucide-react";
import type { LabTrackId } from "@/components/three/LabCanvas";
import { GsapReveal } from "@/components/effects/GsapReveal";
import { TiltCard } from "@/components/effects/TiltCard";
import { OPERATION_STATUS_LABELS, PROJECT_STATUS_LABELS } from "@/lib/utils";

const LabCanvas = dynamic(
  () => import("@/components/three/LabCanvas").then((mod) => mod.LabCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full min-h-[280px] flex flex-col items-center justify-center bg-void/90">
        <div className="h-12 w-12 rounded-full border-2 border-cyan-400/40 border-t-cyan-400 animate-spin" />
        <p className="mt-3 font-mono text-[11px] uppercase tracking-widest text-cyan-300">
          Initializing WebGL Lab Matrix...
        </p>
      </div>
    ),
  }
);

interface LabOperationDTO {
  id: string;
  slug: string;
  name: string;
  category: string;
  status: string;
  description: string;
  progress: number;
  goals: string[];
}

interface LabProjectDTO {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  category: string;
  status: string;
  techStack: string[];
}

interface TrackSpec {
  id: LabTrackId;
  code: string;
  name: string;
  shortName: string;
  accent: string;
  badgeColor: string;
  description: string;
  researchFocus: string;
  stack: string[];
  icon: React.ComponentType<{ className?: string }>;
  matchKeywords: string[];
}

const LAB_CATEGORIES: TrackSpec[] = [
  {
    id: "ai-ml",
    code: "LAB-01",
    name: "Artificial Intelligence & Machine Learning",
    shortName: "AI & ML",
    accent: "from-violet-600 to-indigo-500",
    badgeColor: "text-violet-300 border-violet-500/40 bg-violet-500/15",
    description:
      "Intelligent triage heuristics, healthcare coordination pipelines, predictive telemetry, and practical applied ML engineering.",
    researchFocus:
      "Routing optimization and structured clinical workflow assistance powering platforms such as SehatSetu.",
    stack: ["Python", "PyTorch / Inference APIs", "Next.js", "PostgreSQL", "Vector Search"],
    icon: Brain,
    matchKeywords: ["ai", "ml", "sehatsetu", "intelligence", "coordination"],
  },
  {
    id: "cybersecurity",
    code: "LAB-02",
    name: "Cybersecurity & Ethical Hacking",
    shortName: "Cybersecurity",
    accent: "from-cyan-500 to-blue-600",
    badgeColor: "text-cyan-300 border-cyan-400/40 bg-cyan-500/15",
    description:
      "Proactive network defense, edge anomaly detection, endpoint hardening, and threat visibility for modern infrastructure.",
    researchFocus:
      "Real-time anomalous traffic signature isolation and zero-trust IoT perimeter defense.",
    stack: ["Packet Telemetry", "Anomaly Rules", "Linux Hardening", "Zero-Trust", "SOC Auditing"],
    icon: Shield,
    matchKeywords: ["cyber", "security", "iot", "threat", "hack"],
  },
  {
    id: "web-development",
    code: "LAB-03",
    name: "Web Development",
    shortName: "Web Dev",
    accent: "from-indigo-500 to-cyan-400",
    badgeColor: "text-indigo-200 border-indigo-400/40 bg-indigo-500/15",
    description:
      "High-craft full-stack web experiences combining React/Next.js, motion choreography, 3D WebGL scenes, and responsive accessibility.",
    researchFocus:
      "Sub-second rendering architectures, community systems like Campus Connect, and interactive WebGL interfaces.",
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Framer Motion", "Three.js"],
    icon: Globe,
    matchKeywords: ["campus", "web", "connect", "portal", "platform"],
  },
  {
    id: "software-engineering",
    code: "LAB-04",
    name: "Software Engineering",
    shortName: "Software Eng",
    accent: "from-blue-600 to-violet-600",
    badgeColor: "text-blue-200 border-blue-400/40 bg-blue-500/15",
    description:
      "Normalized relational databases, typed API layers, role-based access control, and resilient production deployments.",
    researchFocus:
      "Modular command-center backends with strict validation, audit trails, and scalable Prisma schemas.",
    stack: ["TypeScript", "Node.js", "PostgreSQL", "Prisma ORM", "Zod", "REST APIs"],
    icon: Code2,
    matchKeywords: ["software", "engineering", "campus", "api", "system"],
  },
  {
    id: "iot",
    code: "LAB-05",
    name: "Internet of Things",
    shortName: "IoT",
    accent: "from-emerald-500 to-cyan-500",
    badgeColor: "text-emerald-300 border-emerald-400/40 bg-emerald-500/15",
    description:
      "Connected sensor meshes, embedded device communication monitoring, and lightweight edge telemetry for physical environments.",
    researchFocus:
      "Securing constrained microcontroller traffic and visualizing distributed node health under IOT Security.",
    stack: ["MQTT / Edge telemetry", "Device Fingerprinting", "Embedded Prototypes", "Real-Time Alerts"],
    icon: Wifi,
    matchKeywords: ["iot", "sensor", "edge", "device", "telemetry"],
  },
  {
    id: "robotics-automation",
    code: "LAB-06",
    name: "Robotics & Automation",
    shortName: "Robotics",
    accent: "from-amber-500 to-orange-500",
    badgeColor: "text-amber-300 border-amber-400/40 bg-amber-500/15",
    description:
      "Autonomous control loops, workflow automation pipelines, and cyber-physical prototyping for rapid operational execution.",
    researchFocus:
      "Automated build verification, robotic telemetry simulation, and programmable hardware actuation.",
    stack: ["Control Logic", "Automation Scripts", "Simulation", "Hardware-Software Bridge"],
    icon: Bot,
    matchKeywords: ["robot", "automation", "autonomous", "hardware"],
  },
  {
    id: "research-development",
    code: "LAB-07",
    name: "Research & Development",
    shortName: "R&D",
    accent: "from-fuchsia-600 to-violet-600",
    badgeColor: "text-fuchsia-300 border-fuchsia-400/40 bg-fuchsia-500/15",
    description:
      "Structured problem framing, literature synthesis, feasibility benchmarking, and translational research cycles.",
    researchFocus:
      "Turning open technical hypotheses into testable operational prototypes during 24-hour and multi-week sprints.",
    stack: ["Technical Audits", "Benchmarking", "Architecture Specs", "Peer Review"],
    icon: FlaskConical,
    matchKeywords: ["research", "development", "protocola", "innovation"],
  },
  {
    id: "experimental",
    code: "LAB-08",
    name: "Experimental Technologies",
    shortName: "Experimental",
    accent: "from-pink-500 to-cyan-400",
    badgeColor: "text-pink-300 border-pink-400/40 bg-pink-500/15",
    description:
      "Frontier creative computing — custom GLSL shaders, interactive spatial HUDs, QR identity verification, and kinetic media tooling.",
    researchFocus:
      "Pushing browser GPU capabilities cleanly while preserving fast load times across mobile and desktop devices.",
    stack: ["GLSL Shaders", "WebGL", "GSAP", "Spatial HUDs", "QR Crypto Identity"],
    icon: Atom,
    matchKeywords: ["experimental", "3d", "webgl", "shader", "frontier"],
  },
];

type DashboardTab =
  | "active-research"
  | "experimental-projects"
  | "technologies"
  | "current-developments"
  | "future-research"
  | "innovation-pipeline";

const DASHBOARD_TABS: Array<{ id: DashboardTab; label: string }> = [
  { id: "active-research", label: "Active Research" },
  { id: "experimental-projects", label: "Experimental Projects" },
  { id: "technologies", label: "Technologies We Explore" },
  { id: "current-developments", label: "Current Developments" },
  { id: "future-research", label: "Future Research" },
  { id: "innovation-pipeline", label: "Innovation Pipeline" },
];

export function LabClient({
  researchOps,
  allOps,
  projects,
  initialTrack,
}: {
  researchOps: LabOperationDTO[];
  allOps: LabOperationDTO[];
  projects: LabProjectDTO[];
  initialTrack?: string;
}) {
  const validInitial = LAB_CATEGORIES.some((c) => c.id === initialTrack)
    ? (initialTrack as LabTrackId)
    : "ai-ml";

  const [activeTrack, setActiveTrack] = useState<LabTrackId>(validInitial);
  const [dashboardTab, setDashboardTab] =
    useState<DashboardTab>("active-research");

  const selected = useMemo(
    () => LAB_CATEGORIES.find((c) => c.id === activeTrack) || LAB_CATEGORIES[0],
    [activeTrack]
  );

  const relatedProjects = useMemo(() => {
    const matched = projects.filter((p) => {
      const hay = `${p.title} ${p.tagline} ${p.category} ${p.techStack.join(" ")}`.toLowerCase();
      return selected.matchKeywords.some((kw) => hay.includes(kw));
    });
    return matched.length > 0 ? matched : projects.slice(0, 2);
  }, [projects, selected]);

  const activeOperations = useMemo(
    () => allOps.filter((o) => o.status === "IN_PROGRESS" || o.category === "RESEARCH"),
    [allOps]
  );
  const futureOperations = useMemo(
    () => allOps.filter((o) => o.status === "PLANNED" || o.category === "UPCOMING"),
    [allOps]
  );

  const SelectedIcon = selected.icon;

  return (
    <div className="space-y-16">
      {/* ==================== INTERACTIVE 3D HOLOGRAPHIC LAB CHAMBER ==================== */}
      <section className="relative glass-panel cyber-border rounded-3xl p-5 sm:p-8 lg:p-10 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 cyber-grid opacity-45"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-cyan-500/15 blur-[110px]"
        />

        {/* Track Selector Pills */}
        <div className="relative z-10 flex flex-wrap gap-2 pb-6 border-b border-white/10">
          {LAB_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const isSelected = cat.id === activeTrack;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveTrack(cat.id)}
                className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-mono transition-all min-h-[38px] ${
                  isSelected
                    ? `bg-gradient-to-r ${cat.accent} text-white shadow-[0_0_24px_rgba(56,189,248,0.4)]`
                    : "border border-white/15 bg-white/5 text-slate-300 hover:border-cyan-400/40 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{cat.shortName}</span>
              </button>
            );
          })}
        </div>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-7">
          {/* Left Holographic Briefing */}
          <motion.div
            key={selected.id}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className="lg:col-span-6 space-y-5"
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-wider ${selected.badgeColor}`}
              >
                <SelectedIcon className="h-3.5 w-3.5" />
                {selected.code} // ACTIVE MODULE
              </span>
              <span className="font-mono text-[11px] text-emerald-400 flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                TELEMETRY ONLINE
              </span>
            </div>

            <h2 className="font-display text-2xl sm:text-4xl font-extrabold gradient-text leading-tight">
              {selected.name}
            </h2>

            <p className="text-sm sm:text-base text-muted leading-relaxed">
              {selected.description}
            </p>

            <div className="rounded-2xl border border-cyan-400/25 bg-void/65 p-4 space-y-1.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-cyan-300">
                Research Direction
              </p>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {selected.researchFocus}
              </p>
            </div>

            {/* Tech Stack */}
            <div className="flex flex-wrap gap-1.5">
              {selected.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-lg border border-violet-500/30 bg-violet-500/10 px-2.5 py-1 font-mono text-[11px] text-violet-200"
                >
                  {tech}
                </span>
              ))}
            </div>

            {/* Related Real Builds */}
            {relatedProjects.length > 0 && (
              <div className="pt-1 space-y-2">
                <p className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
                  Connected Organization Builds
                </p>
                <div className="flex flex-wrap gap-2">
                  {relatedProjects.map((proj) => (
                    <Link
                      key={proj.id}
                      href={`/projects/${proj.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold hover:border-cyan-400/50 hover:text-cyan-300 transition-colors"
                    >
                      <Layers className="h-3.5 w-3.5 text-cyan-400" />
                      {proj.title}
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/projects"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-[0_0_24px_rgba(139,92,246,0.45)]"
              >
                Explore Applied Projects <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/join"
                className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-5 py-2.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20"
              >
                Collaborate in Lab
              </Link>
            </div>
          </motion.div>

          {/* Right Interactive 3D Viewport */}
          <div className="lg:col-span-6">
            <div className="relative h-72 sm:h-96 rounded-2xl border border-cyan-400/30 bg-void/90 overflow-hidden shadow-[inset_0_0_60px_rgba(56,189,248,0.12)]">
              <div className="pointer-events-none absolute top-3 left-3 right-3 z-10 flex items-center justify-between gap-2">
                <span className="rounded-full border border-cyan-400/35 bg-void/80 backdrop-blur-md px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-cyan-300">
                  3D Topology // {selected.shortName}
                </span>
                <span className="hidden sm:inline rounded-full border border-white/15 bg-void/80 px-2.5 py-1 font-mono text-[10px] text-slate-400">
                  Drag to Orbit
                </span>
              </div>
              <LabCanvas mode={activeTrack} />
              <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center justify-between font-mono text-[10px] text-slate-400">
                <span>RENDERER: WEBGL // ADAPTIVE</span>
                <span>STATE: INTERACTIVE</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== ALL 8 LAB DOMAINS GRID ==================== */}
      <section className="space-y-6">
        <GsapReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.26em] text-cyan-400">
              Domain Architecture
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
              8 Core Laboratory Divisions
            </h2>
          </div>
          <p className="text-xs font-mono text-muted">
            Select any division to switch the live 3D simulator above
          </p>
        </GsapReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {LAB_CATEGORIES.map((cat, idx) => {
            const Icon = cat.icon;
            const isSelected = cat.id === activeTrack;
            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.04 }}
              >
                <TiltCard
                  className={`glass-card rounded-2xl p-5 h-full flex flex-col justify-between gap-4 border ${
                    isSelected
                      ? "border-cyan-400/65 shadow-[0_0_28px_rgba(34,211,238,0.22)]"
                      : "border-violet-500/20"
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${cat.accent} text-white shadow-lg`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="font-mono text-[10px] text-cyan-300">
                        {cat.code}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold leading-snug">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-muted leading-relaxed">
                      {cat.description}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-1">
                      {cat.stack.slice(0, 3).map((t) => (
                        <span
                          key={t}
                          className="rounded border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-slate-300"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTrack(cat.id);
                        window.scrollTo({ top: 140, behavior: "smooth" });
                      }}
                      className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-cyan-400/30 bg-cyan-500/10 py-2 font-mono text-[11px] uppercase tracking-wider text-cyan-200 hover:bg-cyan-500/25 transition-colors"
                    >
                      {isSelected ? "Active in Chamber" : "Inspect in 3D"}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </TiltCard>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* ==================== INTERACTIVE LABORATORY DASHBOARD ==================== */}
      <section className="glass-panel rounded-3xl p-5 sm:p-8 border border-violet-500/30 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.26em] text-violet-400 flex items-center gap-1.5">
              <Cpu className="h-3.5 w-3.5 text-cyan-400" />
              Laboratory Command Dashboard
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
              Live Research, Developments &amp; Pipeline
            </h2>
          </div>
          <Link
            href="/operations"
            className="inline-flex items-center gap-1.5 text-xs font-mono text-cyan-300 hover:text-white"
          >
            Open Operations Control Center <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Interactive Dashboard Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
          {DASHBOARD_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setDashboardTab(tab.id)}
              className={`rounded-xl px-3.5 py-2 font-mono text-xs transition-all min-h-[38px] ${
                dashboardTab === tab.id
                  ? "bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-lg"
                  : "border border-white/10 bg-white/5 text-slate-300 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Views */}
        {dashboardTab === "active-research" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {(researchOps.length > 0 ? researchOps : activeOperations).map((op) => (
              <Link
                key={op.id}
                href={`/operations/${op.slug}`}
                className="glass-card rounded-2xl p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-cyan-300">
                    {op.category} // {OPERATION_STATUS_LABELS[op.status] || op.status}
                  </span>
                  <span className="font-mono text-xs text-violet-300">{op.progress}%</span>
                </div>
                <h3 className="font-display text-lg font-bold">{op.name}</h3>
                <p className="text-xs sm:text-sm text-muted line-clamp-2">
                  {op.description}
                </p>
                <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
                    style={{ width: `${op.progress}%` }}
                  />
                </div>
              </Link>
            ))}
            {researchOps.length === 0 && activeOperations.length === 0 && (
              <p className="text-sm text-muted col-span-full py-6 text-center">
                No active research operations logged yet. Add a RESEARCH operation in Admin.
              </p>
            )}
          </div>
        )}

        {dashboardTab === "experimental-projects" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {projects.map((p) => (
              <Link
                key={p.id}
                href={`/projects/${p.slug}`}
                className="glass-card rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase text-cyan-300">
                      {p.category}
                    </span>
                    <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                      {PROJECT_STATUS_LABELS[p.status] || p.status}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold gradient-text">
                    {p.title}
                  </h3>
                  <p className="text-xs text-muted leading-relaxed">{p.tagline}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {p.techStack.slice(0, 4).map((t) => (
                    <span
                      key={t}
                      className="rounded border border-violet-500/25 bg-violet-500/10 px-2 py-0.5 font-mono text-[10px] text-violet-200"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        )}

        {dashboardTab === "technologies" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {LAB_CATEGORIES.map((cat) => (
              <div
                key={cat.id}
                className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-2.5"
              >
                <p className="font-mono text-[11px] uppercase tracking-wider text-cyan-300">
                  {cat.shortName}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {cat.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-violet-500/30 bg-void/70 px-2 py-1 font-mono text-[10px] text-slate-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {dashboardTab === "current-developments" && (
          <div className="space-y-4">
            {activeOperations.map((op) => (
              <Link
                key={op.id}
                href={`/operations/${op.slug}`}
                className="block rounded-2xl border border-white/10 bg-white/5 p-4 hover:border-cyan-400/40 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                  <span className="font-display font-bold flex items-center gap-2">
                    <Activity className="h-4 w-4 text-cyan-400" />
                    {op.name}
                  </span>
                  <span className="font-mono text-xs text-cyan-300">
                    {op.progress}% Complete
                  </span>
                </div>
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 via-blue-500 to-cyan-400"
                    style={{ width: `${op.progress}%` }}
                  />
                </div>
              </Link>
            ))}
          </div>
        )}

        {dashboardTab === "future-research" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {futureOperations.length > 0 ? (
              futureOperations.map((op) => (
                <Link
                  key={op.id}
                  href={`/operations/${op.slug}`}
                  className="glass-card rounded-2xl p-5 space-y-2.5"
                >
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase text-violet-300">
                    <Radar className="h-3.5 w-3.5 text-cyan-400" />
                    Planned Initiative
                  </span>
                  <h3 className="font-display text-lg font-bold">{op.name}</h3>
                  <p className="text-xs text-muted leading-relaxed">
                    {op.description}
                  </p>
                </Link>
              ))
            ) : (
              <div className="col-span-full rounded-2xl border border-white/10 bg-white/5 p-6 text-sm text-muted">
                Upcoming lab roadmaps added via Admin Operations (status PLANNED /
                UPCOMING) appear automatically here.
              </div>
            )}
          </div>
        )}

        {dashboardTab === "innovation-pipeline" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                stage: "STAGE 01",
                title: "Hypothesis & Problem Discovery",
                desc: "Scoping real-world bottlenecks in healthcare, campus ecosystems, and IoT security.",
                icon: Sparkles,
              },
              {
                stage: "STAGE 02",
                title: "Rapid Lab Prototyping",
                desc: "Building modular proofs of concept in 24h hackathons and internal sprints.",
                icon: FlaskConical,
              },
              {
                stage: "STAGE 03",
                title: "Engineering Hardening",
                desc: "Refining schemas, security boundaries, responsive UIs, and automated QA.",
                icon: Shield,
              },
              {
                stage: "STAGE 04",
                title: "Live Deployment",
                desc: "Shipping publicly with ongoing telemetry, operations tracking, and team ownership.",
                icon: Rocket,
              },
            ].map((step) => {
              const StepIcon = step.icon;
              return (
                <div
                  key={step.stage}
                  className="rounded-2xl border border-violet-500/25 bg-void/65 p-5 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-widest text-cyan-300">
                      {step.stage}
                    </span>
                    <StepIcon className="h-4 w-4 text-violet-300" />
                  </div>
                  <h3 className="font-display text-base font-bold">{step.title}</h3>
                  <p className="text-xs text-muted leading-relaxed">{step.desc}</p>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
