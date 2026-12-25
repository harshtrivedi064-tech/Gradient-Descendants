"use client";

import React, { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "framer-motion";
import gsap from "gsap";
import {
  Activity,
  ArrowRight,
  Bell,
  Brain,
  Code2,
  Compass,
  Cpu,
  ExternalLink,
  FlaskConical,
  FolderGit2,
  Github,
  Layers,
  Linkedin,
  Mail,
  Radar,
  Rocket,
  Shield,
  Sparkles,
  Terminal,
  Trophy,
  Users,
  Wifi,
  Zap,
} from "lucide-react";
import { AnimatedCounter } from "@/components/effects/AnimatedCounter";
import { GsapReveal } from "@/components/effects/GsapReveal";
import { MagneticButton } from "@/components/effects/MagneticButton";
import { CountdownTimer } from "@/components/effects/CountdownTimer";
import { TiltCard } from "@/components/effects/TiltCard";
import {
  DEPARTMENT_LABELS,
  OPERATION_CATEGORY_LABELS,
  OPERATION_STATUS_LABELS,
  PROJECT_STATUS_LABELS,
  formatDate,
} from "@/lib/utils";

const HeroCanvas = dynamic(
  () => import("@/components/three/HeroCanvas").then((mod) => mod.HeroCanvas),
  { ssr: false }
);

const LabCanvas = dynamic(
  () => import("@/components/three/LabCanvas").then((mod) => mod.LabCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full min-h-[260px] flex items-center justify-center bg-void/80">
        <div className="h-10 w-10 rounded-full border-2 border-cyan-400/35 border-t-cyan-400 animate-spin" />
      </div>
    ),
  }
);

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
    coverImage: string | null;
    githubUrl: string | null;
    liveUrl: string | null;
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
  founders: Array<{
    id: string;
    name: string;
    roleTitle: string;
    photoUrl: string | null;
    skills: string[];
    githubUrl: string | null;
    linkedinUrl: string | null;
  }>;
  teamMembers: Array<{
    id: string;
    name: string;
    designation: string;
    department: string;
    imageUrl: string | null;
    badgeCode: string | null;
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
  founders,
  teamMembers,
}: HomeProps) {
  const heroTitleRef = useRef<HTMLDivElement>(null);
  const heroAuraRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!heroTitleRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".hero-stagger",
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.8,
          stagger: 0.1,
          ease: "power3.out",
        }
      );
    }, heroTitleRef);

    return () => ctx.revert();
  }, []);

  const handleHeroPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!heroAuraRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    heroAuraRef.current.style.background = `radial-gradient(520px circle at ${x}px ${y}px, rgba(56, 189, 248, 0.12), rgba(139, 92, 246, 0.06) 40%, transparent 72%)`;
  };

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
      code: "01 // DEV",
      title: "Software Engineering",
      desc: "Production-grade full-stack applications, clean relational APIs, and resilient cloud deployments.",
      icon: Code2,
      href: "/innovation-lab?track=software-engineering",
    },
    {
      code: "02 // AI/ML",
      title: "Artificial Intelligence",
      desc: "Applied ML inference workflows, healthcare triage pipelines, and autonomous coordination.",
      icon: Brain,
      href: "/innovation-lab?track=ai-ml",
    },
    {
      code: "03 // SEC",
      title: "Cybersecurity & IoT",
      desc: "IoT threat telemetry monitoring, edge anomaly detection, and zero-trust hardening.",
      icon: Shield,
      href: "/innovation-lab?track=cybersecurity",
    },
    {
      code: "04 // LAB",
      title: "Research & Hackathons",
      desc: "Rapid R&D prototyping, 24-hour engineering sprints, and translational problem solving.",
      icon: FlaskConical,
      href: "/innovation-lab?track=research-development",
    },
  ];

  return (
    <main className="relative overflow-x-hidden">
      {/* ==================== 1. CINEMATIC 3D HERO ==================== */}
      <section
        onPointerMove={handleHeroPointerMove}
        className="relative min-h-[92vh] sm:min-h-screen flex items-center pt-24 pb-16 sm:pt-28 sm:pb-20"
      >
        <HeroCanvas />

        {/* Subtle Pointer-Following Interactive Light Aura */}
        <div
          ref={heroAuraRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] transition-opacity duration-300"
        />

        {/* Atmospheric Radial Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        >
          <div className="absolute top-1/4 left-1/6 h-[320px] sm:h-[460px] w-[320px] sm:w-[460px] rounded-full bg-violet-600/20 blur-[140px]" />
          <div className="absolute bottom-1/4 right-1/5 h-[300px] sm:h-[420px] w-[300px] sm:w-[420px] rounded-full bg-cyan-500/15 blur-[140px]" />
        </div>

        <div
          ref={heroTitleRef}
          className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          <div className="lg:col-span-7 space-y-5 sm:space-y-6">
            <div className="hero-stagger inline-flex items-center gap-2 rounded-full border border-violet-500/40 bg-obsidian/80 px-3.5 sm:px-4 py-1.5 backdrop-blur-md shadow-[0_0_24px_rgba(139,92,246,0.25)] max-w-full">
              <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] sm:tracking-[0.26em] text-violet-200 truncate">
                Command Matrix • {commandStatus}
              </span>
            </div>

            <h1 className="hero-stagger font-display text-[clamp(1.75rem,4.5vw,3.9rem)] font-extrabold tracking-tight leading-[1.02]">
              <span className="inline-block pr-2 gradient-text drop-shadow-[0_0_32px_rgba(139,92,246,0.35)]">
                GRADIENT
              </span>
              <span className="block mt-1 whitespace-nowrap">DESCENDANTS</span>
            </h1>

            <p className="hero-stagger font-mono text-sm sm:text-xl text-cyan-300 tracking-wide">
              &ldquo;{tagline}&rdquo;
            </p>

            <p className="hero-stagger text-sm sm:text-base text-muted max-w-xl leading-relaxed">
              A technology-driven innovation organization co-founded by{" "}
              <span className="font-semibold text-violet-300">Harsh Trivedi</span>{" "}
              and{" "}
              <span className="font-semibold text-cyan-300">Ayush Saxena</span>{" "}
              — engineering real-world systems across Software Development,
              Artificial Intelligence, Cybersecurity, Research, and Hackathons.
            </p>

            <div className="hero-stagger flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3.5 pt-2">
              <Link href="/innovation-lab" className="w-full sm:w-auto">
                <MagneticButton className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-violet-600 via-purple-600 to-blue-600 px-6 sm:px-7 py-3.5 text-sm font-semibold text-white shadow-[0_0_32px_rgba(139,92,246,0.55)] hover:shadow-[0_0_48px_rgba(56,189,248,0.7)] transition-shadow min-h-[48px]">
                  Explore Our Universe
                  <Sparkles className="h-4 w-4" />
                </MagneticButton>
              </Link>

              <Link href="/team" className="w-full sm:w-auto">
                <MagneticButton className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-full border border-cyan-400/45 bg-obsidian/75 px-6 sm:px-7 py-3.5 text-sm font-semibold text-cyan-200 backdrop-blur-md hover:border-cyan-300 hover:bg-cyan-500/15 transition-all min-h-[48px]">
                  Meet Our Team
                  <Users className="h-4 w-4 text-cyan-400" />
                </MagneticButton>
              </Link>
            </div>
          </div>

          {/* Right-side floating HUD accents framing the 3D WebGL Core */}
          <div className="hidden lg:flex lg:col-span-5 flex-col items-end justify-between min-h-[420px] pointer-events-none select-none">
            <div className="glass-panel rounded-2xl px-4 py-3 border border-cyan-400/30 space-y-1 max-w-[240px]">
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

            <div className="glass-panel rounded-2xl px-4 py-3 border border-violet-500/35 space-y-1.5 max-w-[260px]">
              <p className="font-mono text-[10px] uppercase tracking-widest text-violet-300">
                Live Squad Telemetry
              </p>
              <div className="flex items-center gap-3 font-mono text-xs">
                <span className="text-cyan-300">
                  {stats.activeOperations} Active Ops
                </span>
                <span className="text-slate-500">•</span>
                <span className="text-violet-200">
                  {stats.projects} Flagships
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="hidden sm:flex absolute bottom-6 left-1/2 -translate-x-1/2 flex-col items-center gap-2 text-slate-400">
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
      <div className="relative overflow-hidden border-y border-violet-500/20 bg-obsidian/75 py-3.5 backdrop-blur-md">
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

      {/* ==================== 2. LIVE DATABASE TELEMETRY STATS ==================== */}
      <section className="relative py-16 sm:py-20 bg-abyss/60 border-b border-violet-500/15">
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

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
            {statCards.map((item, i) => {
              const Icon = item.icon;
              return (
                <Link key={item.label} href={item.href}>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.06 }}
                    className="h-full"
                  >
                    <TiltCard className="glass-card rounded-2xl p-4 sm:p-5 h-full group">
                      <div
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${item.accent} text-white mb-3.5 shadow-lg`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="font-display text-2xl sm:text-4xl font-extrabold gradient-text">
                        <AnimatedCounter value={item.value} />
                      </div>
                      <p className="mt-1 text-[11px] sm:text-xs font-mono uppercase tracking-wider text-muted group-hover:text-cyan-300 transition-colors">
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

      {/* ==================== 3. ABOUT US (MISSION & VISION) ==================== */}
      <section className="py-16 sm:py-24 relative">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <GsapReveal className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.25em] text-cyan-400">
              <Compass className="h-3.5 w-3.5" />
              About Gradient Descendants
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
              Not Just a Student Team.{" "}
              <span className="gradient-text">An Engineering Organization.</span>
            </h2>
            <p className="text-sm sm:text-base text-muted leading-relaxed">
              We operate as a structured technology &amp; innovation collective —
              combining disciplined software engineering, applied Artificial
              Intelligence, defensive Cybersecurity, applied R&amp;D, and
              entrepreneurial execution to transform ambitious ideas into deployed
              real-world systems.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {[
                "Software Development",
                "Artificial Intelligence",
                "Cybersecurity",
                "Research & R&D",
                "Hackathons",
                "Real-World Solutions",
              ].map((focus) => (
                <span
                  key={focus}
                  className="rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 font-mono text-[11px] text-violet-200"
                >
                  {focus}
                </span>
              ))}
            </div>
            <div className="pt-2">
              <Link
                href="/about"
                className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-500/10 px-5 py-2.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20 transition-colors"
              >
                Explore Our Blueprint &amp; Timeline
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </GsapReveal>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TiltCard className="glass-panel rounded-2xl p-5 sm:p-6 space-y-3 border border-violet-500/30">
              <span className="font-mono text-[10px] uppercase tracking-widest text-violet-300">
                01 // MISSION
              </span>
              <h3 className="font-display text-xl font-bold">Ship Real Systems</h3>
              <p className="text-xs sm:text-sm text-muted leading-relaxed">
                Move beyond theoretical slide decks by shipping resilient full-stack
                software, intelligent coordination engines, and verified security
                telemetry.
              </p>
            </TiltCard>
            <TiltCard className="glass-panel rounded-2xl p-5 sm:p-6 space-y-3 border border-cyan-400/30">
              <span className="font-mono text-[10px] uppercase tracking-widest text-cyan-300">
                02 // VISION
              </span>
              <h3 className="font-display text-xl font-bold">Technical Excellence</h3>
              <p className="text-xs sm:text-sm text-muted leading-relaxed">
                Cultivate multidisciplinary engineers across Development, AI/ML,
                Cybersecurity, Research, Design, and Operations ready for national
                arenas.
              </p>
            </TiltCard>
          </div>
        </div>
      </section>

      {/* ==================== 4. WHAT WE DO (CORE CAPABILITIES) ==================== */}
      <section className="py-16 sm:py-20 bg-abyss/50 border-y border-violet-500/15">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <GsapReveal className="text-center max-w-2xl mx-auto mb-12 space-y-3">
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-violet-400">
              What We Do
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold gradient-text">
              Built at the Intersection of Code &amp; Curiosity
            </h2>
          </GsapReveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {pillars.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <motion.div
                  key={pillar.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.08 }}
                >
                  <Link href={pillar.href} className="block h-full">
                    <TiltCard className="glass-card rounded-2xl p-6 space-y-4 h-full flex flex-col justify-between">
                      <div className="space-y-4">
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
                      </div>
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-cyan-300">
                        Open in Lab <ArrowRight className="h-3 w-3" />
                      </span>
                    </TiltCard>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== 5. INNOVATION LAB 3D PREVIEW ==================== */}
      <section className="py-16 sm:py-24 relative">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="glass-panel cyber-border rounded-3xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center overflow-hidden relative">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 cyber-grid opacity-35"
            />
            <div className="relative z-10 lg:col-span-6 space-y-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-500/10 px-3.5 py-1 font-mono text-[11px] uppercase tracking-widest text-cyan-300">
                <Wifi className="h-3.5 w-3.5" />
                Experimental R&amp;D Facility
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold gradient-text">
                Step Inside the Innovation Lab
              </h2>
              <p className="text-sm sm:text-base text-muted leading-relaxed">
                Explore our interactive 3D topologies across 8 frontier divisions —
                Artificial Intelligence, Cybersecurity, Web Engineering, Software
                Architecture, IoT, Robotics, R&amp;D, and Experimental Computing.
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  "AI & ML",
                  "Cybersecurity",
                  "Web Dev",
                  "IoT",
                  "Robotics",
                  "Experimental",
                ].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-slate-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <div className="pt-2">
                <Link href="/innovation-lab">
                  <MagneticButton className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-cyan-500 to-violet-600 px-7 py-3.5 text-sm font-semibold text-white shadow-[0_0_30px_rgba(34,211,238,0.4)]">
                    Explore Innovation Lab
                    <FlaskConical className="h-4 w-4" />
                  </MagneticButton>
                </Link>
              </div>
            </div>

            <div className="relative z-10 lg:col-span-6 h-64 sm:h-80 rounded-2xl border border-cyan-400/30 bg-void/90 overflow-hidden">
              <span className="pointer-events-none absolute top-3 left-3 z-10 rounded-full border border-cyan-400/35 bg-void/80 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-cyan-300">
                Live Neural Mesh • Drag to Orbit
              </span>
              <LabCanvas mode="ai-ml" />
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 6. FEATURED PROJECTS ==================== */}
      <section className="py-16 sm:py-24 bg-abyss/50 border-y border-violet-500/15">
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

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.slice(0, 3).map((proj, idx) => (
              <motion.div
                key={proj.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.08 }}
              >
                <TiltCard className="glass-card rounded-3xl overflow-hidden h-full flex flex-col justify-between">
                  <div>
                    {proj.coverImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={proj.coverImage}
                        alt={proj.title}
                        className="h-44 w-full object-cover border-b border-white/10"
                      />
                    ) : (
                      <div className="h-32 w-full bg-gradient-to-br from-violet-950/70 via-obsidian to-cyan-950/50 border-b border-white/10 flex items-center justify-between px-6">
                        <span className="font-mono text-xs uppercase tracking-widest text-cyan-300">
                          {proj.category}
                        </span>
                        <Cpu className="h-8 w-8 text-violet-400/50" />
                      </div>
                    )}

                    <div className="p-6 space-y-3">
                      <div className="flex items-center justify-between gap-2">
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
                      <p className="text-sm text-muted leading-relaxed line-clamp-3">
                        {proj.tagline}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {proj.techStack.slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md border border-violet-500/25 bg-violet-500/10 px-2 py-0.5 font-mono text-[10px] text-violet-200"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="px-6 py-4 border-t border-white/10 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {proj.githubUrl && (
                        <a
                          href={proj.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`${proj.title} GitHub repository`}
                          className="rounded-lg border border-white/15 bg-white/5 p-2 text-slate-300 hover:border-violet-400 hover:text-white transition-colors"
                        >
                          <Github className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {proj.liveUrl && (
                        <a
                          href={proj.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`${proj.title} Live demo`}
                          className="rounded-lg border border-white/15 bg-white/5 p-2 text-slate-300 hover:border-cyan-400 hover:text-white transition-colors"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                    <Link
                      href={`/projects/${proj.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-white"
                    >
                      Explore Project <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </TiltCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== 7. OUR FOUNDERS & TEAM ==================== */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <GsapReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.25em] text-cyan-400">
                Leadership &amp; Roster
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold mt-1">
                Founders &amp; Core Collective
              </h2>
            </div>
            <div className="flex flex-wrap gap-4 text-xs font-mono">
              <Link href="/founders" className="text-violet-300 hover:text-cyan-300">
                Founder Profiles →
              </Link>
              <Link href="/team" className="text-cyan-300 hover:text-white">
                Full Team Directory →
              </Link>
            </div>
          </GsapReveal>

          {founders.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {founders.map((f) => (
                <TiltCard
                  key={f.id}
                  maxTilt={4}
                  className="glass-panel rounded-3xl p-5 sm:p-7 flex flex-col sm:flex-row items-start sm:items-center gap-5 border border-violet-500/30"
                >
                  <div className="h-20 w-20 sm:h-24 sm:w-24 shrink-0 rounded-2xl overflow-hidden border border-cyan-400/40 bg-gradient-to-br from-violet-600/30 to-cyan-500/20 flex items-center justify-center">
                    {f.photoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={f.photoUrl}
                        alt={f.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="font-display text-2xl font-extrabold gradient-text">
                        {f.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-2">
                    <span className="inline-block rounded-full border border-cyan-400/35 bg-cyan-400/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-cyan-300">
                      {f.roleTitle}
                    </span>
                    <h3 className="font-display text-xl sm:text-2xl font-bold">
                      {f.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {f.githubUrl && (
                        <a
                          href={f.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-mono hover:border-violet-400"
                        >
                          <Github className="h-3 w-3" /> GitHub
                        </a>
                      )}
                      {f.linkedinUrl && (
                        <a
                          href={f.linkedinUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] font-mono hover:border-cyan-400"
                        >
                          <Linkedin className="h-3 w-3 text-cyan-300" /> LinkedIn
                        </a>
                      )}
                      <Link
                        href="/founders"
                        className="text-[11px] font-mono text-violet-300 hover:text-cyan-300 ml-auto"
                      >
                        Profile →
                      </Link>
                    </div>
                  </div>
                </TiltCard>
              ))}
            </div>
          )}

          {teamMembers.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {teamMembers.slice(0, 4).map((m) => (
                <Link
                  key={m.id}
                  href={m.badgeCode ? `/team/id/${m.badgeCode}` : "/team"}
                  className="glass-card rounded-2xl p-4 flex items-center gap-3.5"
                >
                  <div className="h-12 w-12 shrink-0 rounded-xl overflow-hidden border border-violet-500/35 bg-violet-500/15 flex items-center justify-center">
                    {m.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={m.imageUrl}
                        alt={m.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="font-display text-sm font-bold text-cyan-300">
                        {m.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold truncate">{m.name}</p>
                    <p className="text-[11px] text-cyan-300 truncate">
                      {m.designation}
                    </p>
                    <p className="font-mono text-[10px] text-muted truncate">
                      {DEPARTMENT_LABELS[m.department] || m.department}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ==================== 8. ACTIVITIES, OPERATIONS & HACKATHONS ==================== */}
      <section className="py-16 sm:py-20 bg-abyss/60 border-y border-violet-500/15">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <GsapReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.25em] text-cyan-400 flex items-center gap-2">
                <Activity className="h-3.5 w-3.5" />
                Operations Control Center
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold mt-2">
                Active Missions, Events &amp; Hackathons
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
            <div className="glass-panel rounded-3xl p-5 sm:p-8 border border-cyan-500/30 bg-gradient-to-br from-violet-950/35 via-obsidian/80 to-blue-950/35">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="space-y-2 max-w-2xl">
                  <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-400/10 px-3 py-1 font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-cyan-300">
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
                    <h3 className="font-display text-xl font-bold">{op.name}</h3>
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

          {/* Hackathon Timeline + Public Notices */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="glass-panel rounded-3xl p-5 sm:p-8 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-widest text-cyan-400">
                    Arena Participation
                  </span>
                  <h3 className="font-display text-xl sm:text-2xl font-bold mt-1">
                    Hackathon Timeline
                  </h3>
                </div>
                <Link
                  href="/hackathons"
                  className="text-xs font-mono text-violet-300 hover:text-white inline-flex items-center gap-1 shrink-0"
                >
                  Explore Archive <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="space-y-2.5">
                {hackathons.slice(0, 7).map((h) => (
                  <Link
                    key={h.id}
                    href={`/hackathons#${h.slug}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/5 px-3.5 sm:px-4 py-2.5 hover:border-violet-500/40 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{h.eventName}</p>
                      <p className="text-xs text-muted truncate">
                        {h.organizer || "Official Participation"}
                      </p>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] uppercase px-2.5 py-0.5 rounded-full border border-violet-500/30 text-violet-300">
                      {h.verifiedWinner ? "Verified Award" : "Participated"}
                    </span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="glass-panel rounded-3xl p-5 sm:p-8 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-xl sm:text-2xl font-bold flex items-center gap-2">
                  <Bell className="h-5 w-5 text-cyan-400" />
                  Public Announcements
                </h3>
                <Link
                  href="/blog"
                  className="text-xs font-mono text-violet-300 hover:text-white shrink-0"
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
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm">{a.title}</span>
                        <span className="font-mono text-[10px] text-cyan-300 shrink-0">
                          {a.type}
                        </span>
                      </div>
                      <p className="text-xs text-muted leading-relaxed">
                        {a.message}
                      </p>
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
          </div>
        </div>
      </section>

      {/* ==================== 9. CINEMATIC CLOSING MANIFESTO ==================== */}
      <section className="py-20 sm:py-28 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(139,92,246,0.22),rgba(56,189,248,0.08)_45%,transparent_75%)]"
        />
        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-violet-500/40 bg-violet-500/10 px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.28em] text-violet-200">
            Gradient Descendants // Command Declaration
          </span>
          <h2 className="font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight gradient-text">
            WE DON&apos;T FOLLOW THE FUTURE. WE ENGINEER IT.
          </h2>
          <p className="text-sm sm:text-base text-muted max-w-2xl mx-auto leading-relaxed">
            Partner with us on ambitious research, recruit your engineering talent
            into our active squads, or collaborate on high-impact builds.
          </p>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-4 pt-3">
            <Link href="/join" className="w-full sm:w-auto">
              <MagneticButton className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-500 px-8 py-4 text-sm font-bold text-white shadow-[0_0_36px_rgba(139,92,246,0.5)] min-h-[48px]">
                <Rocket className="h-4 w-4" />
                Join Our Team
              </MagneticButton>
            </Link>
            <Link href="/contact" className="w-full sm:w-auto">
              <MagneticButton className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-8 py-4 text-sm font-semibold hover:border-cyan-400/50 hover:bg-white/10 transition-all min-h-[48px]">
                <Mail className="h-4 w-4 text-cyan-300" />
                Contact Command Hub
              </MagneticButton>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
