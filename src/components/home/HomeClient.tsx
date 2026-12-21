"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import gsap from "gsap";
import {
  Activity,
  ArrowRight,
  Bell,
  Code2,
  Cpu,
  FolderGit2,
  Layers,
  Radar,
  Rocket,
  Shield,
  Sparkles,
  Terminal,
  Trophy,
  Users,
  Zap,
} from "lucide-react";
import { HeroCanvas } from "@/components/three/HeroCanvas";
import { AnimatedCounter } from "@/components/effects/AnimatedCounter";
import { GsapReveal } from "@/components/effects/GsapReveal";
import { MagneticButton } from "@/components/effects/MagneticButton";
import { CountdownTimer } from "@/components/effects/CountdownTimer";
import { TiltCard } from "@/components/effects/TiltCard";
import {
  OPERATION_CATEGORY_LABELS,
  OPERATION_STATUS_LABELS,
  PROJECT_STATUS_LABELS,
  formatDate,
} from "@/lib/utils";

interface HomeProps {
  tagline: string;
  commandStatus: string;
  stats: {
    teamMembers: number;
    projects: number;
    hackathons: number;
    upcomingOperations: number;
    achievements: number;
    activeOperations: number;
  };
  operations: Array<{
    id: string;
    slug: string;
    name: string;
    category: string;
    status: string;
    description: string;
    startDate: string | null;
    progress: number;
  }>;
  projects: Array<{
    id: string;
    slug: string;
    title: string;
    tagline: string;
    category: string;
    status: string;
    techStack: string[];
  }>;
  announcements: Array<{
    id: string;
    title: string;
    message: string;
    type: string;
    linkUrl: string | null;
    linkLabel: string | null;
    createdAt: string;
  }>;
  hackathons: Array<{
    id: string;
    slug: string;
    eventName: string;
    organizer: string | null;
    verifiedWinner: boolean;
  }>;
}

const MARQUEE_ITEMS = [
  "SOFTWARE ENGINEERING",
  "ARTIFICIAL INTELLIGENCE",
  "CYBERSECURITY",
  "SEHATSETU",
  "CAMPUS CONNECT",
  "IOT SECURITY",
  "INNOVATION LAB",
  "HACKATHON SPRINTS",
  "RESEARCH & DEVELOPMENT",
];

export function HomeClient({
  tagline,
  commandStatus,
  stats,
  operations,
  projects,
  announcements,
  hackathons,
}: HomeProps) {
  const heroTitleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!heroTitleRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".hero-stagger",
        { opacity: 0, y: 28 },
        {
          opacity: 1,
          y: 0,
          duration: 0.85,
          stagger: 0.11,
          ease: "power3.out",
        }
      );
    }, heroTitleRef);

    return () => ctx.revert();
  }, []);

  const nextUpcoming = operations.find(
    (op) => op.category === "UPCOMING" && op.startDate
  );

  const statCards = [
    {
      label: "Team Members",
      value: stats.teamMembers,
      icon: Users,
      accent: "from-violet-500 to-purple-500",
      href: "/team",
    },
    {
      label: "Projects",
      value: stats.projects,
      icon: FolderGit2,
      accent: "from-blue-500 to-cyan-400",
      href: "/projects",
    },
    {
      label: "Hackathons",
      value: stats.hackathons,
      icon: Zap,
      accent: "from-fuchsia-500 to-violet-500",
      href: "/hackathons",
    },
    {
      label: "Upcoming Ops",
      value: stats.upcomingOperations,
      icon: Radar,
      accent: "from-cyan-400 to-indigo-500",
      href: "/operations/upcoming",
    },
    {
      label: "Verified Achievements",
      value: stats.achievements,
      icon: Trophy,
      accent: "from-amber-400 to-orange-500",
      href: "/achievements",
    },
  ];

  const pillars = [
    {
      code: "01 // SYS",
      title: "Software Engineering",
      desc: "Production-grade full-stack platforms, normalized APIs, and resilient cloud systems.",
      icon: Code2,
    },
    {
      code: "02 // AI",
      title: "Artificial Intelligence",
      desc: "Applied ML pipelines, intelligent healthcare coordination, and automation workflows.",
      icon: Cpu,
    },
    {
      code: "03 // SEC",
      title: "Cybersecurity",
      desc: "IoT threat detection, edge telemetry monitoring, and proactive defense architecture.",
      icon: Shield,
    },
    {
      code: "04 // R&D",
      title: "Research & Hackathons",
      desc: "Rapid high-stakes prototyping, experimental R&D, and real-world venture execution.",
      icon: Sparkles,
    },
  ];

  return (
    <main className="relative overflow-hidden">
      {/* ==================== CINEMATIC 3D HERO ==================== */}
      <section className="relative min-h-screen flex items-center pt-24 pb-20">
        <HeroCanvas />

        {/* Atmospheric Radial Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
        >
          <div className="absolute top-1/4 left-1/6 h-[460px] w-[460px] rounded-full bg-violet-600/20 blur-[160px]" />
          <div className="absolute bottom-1/4 right-1/5 h-[420px] w-[420px] rounded-full bg-cyan-500/15 blur-[160px]" />
        </div>

        <div
          ref={heroTitleRef}
          className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          <div className="lg:col-span-7 space-y-6">
            <div className="hero-stagger inline-flex items-center gap-2.5 rounded-full border border-violet-500/40 bg-obsidian/75 px-4 py-1.5 backdrop-blur-md shadow-[0_0_24px_rgba(139,92,246,0.25)]">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-violet-200">
                Command Matrix • {commandStatus}
              </span>
            </div>

            <h1 className="hero-stagger font-display text-4xl sm:text-5xl lg:text-[3.6rem] xl:text-[4.25rem] font-extrabold tracking-tight leading-[0.95] overflow-visible">
              <span className="inline-block pr-3 gradient-text drop-shadow-[0_0_32px_rgba(139,92,246,0.35)]">
                GRADIENT
              </span>
              <span className="block mt-1.5 pr-2">DESCENDANTS</span>
            </h1>

            <p className="hero-stagger font-mono text-base sm:text-xl text-cyan-300 tracking-wide">
              &ldquo;{tagline}&rdquo;
            </p>

            <p className="hero-stagger text-sm sm:text-base text-muted max-w-xl leading-relaxed">
              An ambitious technology &amp; innovation collective co-founded by{" "}
              <span className="font-semibold text-violet-300">Harsh Trivedi</span>{" "}
              and{" "}
              <span className="font-semibold text-cyan-300">Ayush Saxena</span>{" "}
              — engineering real-world systems across Software Development,
              Artificial Intelligence, Cybersecurity, Research, and Hackathons.
            </p>

            <div className="hero-stagger flex flex-wrap items-center gap-4 pt-2">
              <Link href="/team">
                <MagneticButton className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-violet-600 via-purple-600 to-blue-600 px-7 py-3.5 text-sm font-semibold text-white shadow-[0_0_32px_rgba(139,92,246,0.55)] hover:shadow-[0_0_48px_rgba(56,189,248,0.7)] transition-shadow">
                  Explore Our Team
                  <Users className="h-4 w-4" />
                </MagneticButton>
              </Link>

              <Link href="/operations">
                <MagneticButton className="inline-flex items-center gap-2.5 rounded-full border border-cyan-400/45 bg-obsidian/70 px-7 py-3.5 text-sm font-semibold text-cyan-200 backdrop-blur-md hover:border-cyan-300 hover:bg-cyan-500/15 transition-all">
                  Explore Our Operations
                  <Radar className="h-4 w-4 text-cyan-400" />
                </MagneticButton>
              </Link>
            </div>
          </div>

          {/* Right-side floating HUD accents framing the 3D WebGL Core */}
          <div className="hidden lg:flex lg:col-span-5 flex-col items-end justify-between min-h-[420px] pointer-events-none select-none">
            <div className="glass-panel rounded-2xl px-4 py-3 border border-cyan-400/30 space-y-1 max-w-[230px]">
              <div className="flex items-center justify-between gap-3 font-mono text-[10px] text-cyan-300">
                <span className="flex items-center gap-1.5">
                  <Terminal className="h-3 w-3" />
                  CORE.SHADER
                </span>
                <span className="text-emerald-400">ACTIVE</span>
              </div>
              <p className="font-mono text-[10px] text-slate-400">
                Interactive WebGL Neural Matrix • Move cursor &amp; scroll
              </p>
            </div>

            <div className="glass-panel rounded-2xl px-4 py-3 border border-violet-500/35 space-y-1.5 max-w-[250px]">
              <p className="font-mono text-[10px] uppercase tracking-widest text-violet-300">
                Live Squad Telemetry
              </p>
              <div className="flex items-center gap-3 font-mono text-xs">
                <span className="text-cyan-300">{stats.activeOperations} Active Ops</span>
                <span className="text-slate-500">•</span>
                <span className="text-violet-200">{stats.projects} Flagships</span>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-7 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-slate-400">
          <span className="font-mono text-[10px] uppercase tracking-[0.3em]">
            Scroll to descend
          </span>
          <div className="h-7 w-4 rounded-full border border-violet-400/40 flex justify-center p-1">
            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ repeat: Infinity, duration: 1.6 }}
              className="h-1.5 w-1.5 rounded-full bg-cyan-400"
            />
          </div>
        </div>
      </section>

      {/* ==================== KINETIC MARQUEE BAND ==================== */}
      <div className="relative overflow-hidden border-y border-violet-500/20 bg-obsidian/70 py-3.5 backdrop-blur-md">
        <div className="animate-marquee flex items-center gap-8 whitespace-nowrap">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-3 font-mono text-xs uppercase tracking-[0.26em] text-slate-300"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-violet-400 to-cyan-400" />
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* ==================== LIVE DATABASE TELEMETRY STATS ==================== */}
      <section className="relative py-18 py-20 bg-abyss/60 border-b border-violet-500/15">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <GsapReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.25em] text-cyan-400">
                Live Database Telemetry
              </span>
              <h2 className="font-display text-2xl sm:text-4xl font-bold mt-1">
                Verified Organization Metrics
              </h2>
            </div>
            <p className="text-xs font-mono text-muted">
              100% live counts queried directly from PostgreSQL
            </p>
          </GsapReveal>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {statCards.map((item, i) => {
              const Icon = item.icon;
              return (
                <Link key={item.label} href={item.href}>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.08 }}
                    className="h-full"
                  >
                    <TiltCard className="glass-card rounded-2xl p-5 h-full group">
                      <div
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${item.accent} text-white mb-4 shadow-lg`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="font-display text-3xl sm:text-4xl font-extrabold gradient-text">
                        <AnimatedCounter value={item.value} />
                      </div>
                      <p className="mt-1 text-xs font-mono uppercase tracking-wider text-muted group-hover:text-cyan-300 transition-colors">
                        {item.label}
                      </p>
                    </TiltCard>
                  </motion.div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== CORE CAPABILITIES ==================== */}
      <section className="py-24 relative">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <GsapReveal className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-violet-400">
              Engineering Domains
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold gradient-text">
              Built at the Intersection of Code &amp; Curiosity
            </h2>
          </GsapReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {pillars.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <motion.div
                  key={pillar.title}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                >
                  <TiltCard className="glass-card rounded-2xl p-6 space-y-4 h-full">
                    <div className="flex items-center justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-violet-500/35 bg-violet-500/15 text-cyan-300">
                        <Icon className="h-6 w-6" />
                      </div>
                      <span className="font-mono text-[10px] text-violet-400/80">
                        {pillar.code}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-muted leading-relaxed">
                      {pillar.desc}
                    </p>
                  </TiltCard>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== OPERATIONS COMMAND MONITOR ==================== */}
      <section className="py-20 bg-abyss/50 border-y border-violet-500/15">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <GsapReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.25em] text-cyan-400 flex items-center gap-2">
                <Activity className="h-3.5 w-3.5" />
                Operations Control Center
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold mt-2">
                Active &amp; Upcoming Missions
              </h2>
            </div>
            <Link
              href="/operations"
              className="inline-flex items-center gap-2 text-sm font-semibold text-violet-300 hover:text-cyan-300 transition-colors"
            >
              Open Full Control Center <ArrowRight className="h-4 w-4" />
            </Link>
          </GsapReveal>

          {nextUpcoming && (
            <div className="glass-panel rounded-3xl p-6 sm:p-8 mb-8 border border-cyan-500/30 bg-gradient-to-br from-violet-950/35 via-obsidian/80 to-blue-950/35">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                  <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-400/10 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-cyan-300">
                    Next Upcoming Operation • Launch Countdown
                  </span>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold">
                    {nextUpcoming.name}
                  </h3>
                  <p className="text-sm text-muted line-clamp-2">
                    {nextUpcoming.description}
                  </p>
                  <p className="font-mono text-xs text-violet-300">
                    Scheduled Start: {formatDate(nextUpcoming.startDate)}
                  </p>
                </div>
                <div className="flex flex-col items-start lg:items-end gap-3">
                  <CountdownTimer targetDate={nextUpcoming.startDate} />
                  <Link
                    href={`/operations/${nextUpcoming.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-cyan-300 hover:text-white"
                  >
                    Inspect Mission Brief <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {operations.slice(0, 3).map((op) => (
              <Link key={op.id} href={`/operations/${op.slug}`}>
                <TiltCard className="glass-card rounded-2xl p-6 h-full flex flex-col justify-between gap-5">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-2.5 py-0.5 font-mono text-[10px] uppercase text-violet-300">
                        {OPERATION_CATEGORY_LABELS[op.category] || op.category}
                      </span>
                      <span className="font-mono text-[11px] text-cyan-300">
                        {OPERATION_STATUS_LABELS[op.status] || op.status}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-bold">
                      {op.name}
                    </h3>
                    <p className="text-sm text-muted line-clamp-3">
                      {op.description}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between font-mono text-xs">
                      <span className="text-muted">Progress</span>
                      <span className="text-cyan-300">{op.progress}%</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
                        style={{ width: `${op.progress}%` }}
                      />
                    </div>
                  </div>
                </TiltCard>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== FEATURED PROJECTS ==================== */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <GsapReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.25em] text-violet-400 flex items-center gap-2">
                <Layers className="h-3.5 w-3.5" />
                Project Showcase
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold mt-2">
                Flagship Builds &amp; Prototypes
              </h2>
            </div>
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 text-sm font-semibold text-violet-300 hover:text-cyan-300 transition-colors"
            >
              View All Projects <ArrowRight className="h-4 w-4" />
            </Link>
          </GsapReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {projects.slice(0, 3).map((proj, idx) => (
              <motion.div
                key={proj.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
              >
                <Link href={`/projects/${proj.slug}`}>
                  <TiltCard className="glass-card rounded-2xl p-6 h-full flex flex-col justify-between gap-5">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] uppercase tracking-wider text-cyan-400">
                          {proj.category}
                        </span>
                        <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] text-slate-300">
                          {PROJECT_STATUS_LABELS[proj.status] || proj.status}
                        </span>
                      </div>
                      <h3 className="font-display text-2xl font-bold gradient-text">
                        {proj.title}
                      </h3>
                      <p className="text-sm text-muted leading-relaxed">
                        {proj.tagline}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {proj.techStack.slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-violet-500/25 bg-violet-500/10 px-2 py-0.5 font-mono text-[10px] text-violet-200"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </TiltCard>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== HACKATHON ARCHIVE STRIP + ANNOUNCEMENTS ==================== */}
      <section className="py-20 bg-abyss/60 border-t border-violet-500/15">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Hackathon Records */}
          <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-widest text-cyan-400">
                  Arena Participation
                </span>
                <h3 className="font-display text-2xl font-bold mt-1">
                  Hackathon Timeline
                </h3>
              </div>
              <Link
                href="/hackathons"
                className="text-xs font-mono text-violet-300 hover:text-white inline-flex items-center gap-1"
              >
                Explore Archive <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="space-y-2.5">
              {hackathons.slice(0, 7).map((h) => (
                <Link
                  key={h.id}
                  href={`/hackathons#${h.slug}`}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 hover:border-violet-500/40 transition-colors"
                >
                  <div>
                    <p className="text-sm font-semibold">{h.eventName}</p>
                    <p className="text-xs text-muted">
                      {h.organizer || "Official Participation"}
                    </p>
                  </div>
                  <span className="font-mono text-[10px] uppercase px-2.5 py-0.5 rounded-full border border-violet-500/30 text-violet-300">
                    {h.verifiedWinner ? "Verified Award" : "Participated"}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          {/* Public Announcements & Recruitment CTA */}
          <div className="flex flex-col justify-between gap-6">
            <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-2xl font-bold flex items-center gap-2">
                  <Bell className="h-5 w-5 text-cyan-400" />
                  Public Announcements
                </h3>
                <Link
                  href="/blog"
                  className="text-xs font-mono text-violet-300 hover:text-white"
                >
                  All Dispatches
                </Link>
              </div>
              <div className="space-y-3">
                {announcements.length === 0 ? (
                  <p className="text-sm text-muted">
                    No active announcements posted.
                  </p>
                ) : (
                  announcements.slice(0, 3).map((a) => (
                    <div
                      key={a.id}
                      className="rounded-xl border border-violet-500/20 bg-white/5 p-4 space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-sm">{a.title}</span>
                        <span className="font-mono text-[10px] text-cyan-300">
                          {a.type}
                        </span>
                      </div>
                      <p className="text-xs text-muted">{a.message}</p>
                      {a.linkUrl && (
                        <Link
                          href={a.linkUrl}
                          className="inline-flex items-center gap-1 text-xs text-violet-300 hover:text-cyan-300 pt-1"
                        >
                          {a.linkLabel || "Learn more"}{" "}
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            <TiltCard className="glass-panel rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-violet-900/40 via-indigo-900/30 to-cyan-900/30 border border-violet-500/35 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-xl font-bold">
                  Ready to Engineer the Future?
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  Apply to join our AI, Cybersecurity, Development, Design, or
                  Operations squads.
                </p>
              </div>
              <Link href="/join" className="shrink-0">
                <MagneticButton className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-5 py-2.5 text-xs font-bold text-white shadow-lg">
                  <Rocket className="h-4 w-4" />
                  Join Our Team
                </MagneticButton>
              </Link>
            </TiltCard>
          </div>
        </div>
      </section>
    </main>
  );
}
