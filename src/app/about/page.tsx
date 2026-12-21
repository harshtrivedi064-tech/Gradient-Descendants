"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Compass,
  Cpu,
  Globe2,
  MapPin,
  ShieldCheck,
  Sparkles,
  Terminal,
  Zap,
} from "lucide-react";
import { PageShell } from "@/components/layout/PageShell";
import { GsapReveal } from "@/components/effects/GsapReveal";

const TIMELINE = [
  {
    phase: "Phase 01",
    title: "Formation & Founding Charter",
    desc: "Co-founded by Harsh Trivedi and Ayush Saxena around a shared drive to build real-world AI, software, and cybersecurity systems.",
  },
  {
    phase: "Phase 02",
    title: "Flagship Engineering & Hackathons",
    desc: "Rapid sprint execution across HackIndia, Hack Sky, 13th Protocola, Inceptrix 3.0, AKTU Innovate & Elevate, HackIndia CyberTech, and Axis HackSprint.",
  },
  {
    phase: "Phase 03",
    title: "Core Platforms: SehatSetu, Campus Connect & IOT Security",
    desc: "Evolved hackathon architectures into ongoing software, AI healthcare coordination, campus community, and IoT threat telemetry projects.",
  },
  {
    phase: "Phase 04",
    title: "Operations Control Center & Open Innovation Lab",
    desc: "Structured multidisciplinary departments across Development, AI/ML, Cybersecurity, Research, Design, and Operations.",
  },
];

const NODES = [
  {
    id: "hq",
    label: "Command Hub • India",
    coords: { x: "66%", y: "44%" },
    detail: "Primary engineering, hackathon sprint command, and founding leadership.",
  },
  {
    id: "campus",
    label: "Campus Innovation Nodes",
    coords: { x: "63%", y: "39%" },
    detail: "AKTU & national university hackathon collaborations and student developer circles.",
  },
  {
    id: "cloud",
    label: "Distributed Remote Mesh",
    coords: { x: "28%", y: "35%" },
    detail: "Cloud deployments, open-source repositories, and async engineering sprints.",
  },
];

export default function AboutPage() {
  const [activeNode, setActiveNode] = useState(NODES[0]);

  return (
    <PageShell
      badge="Organization Blueprint"
      title="Engineering Tomorrow's Systems Today"
      subtitle="Gradient Descendants is a multidisciplinary technology and innovation collective built on software engineering, artificial intelligence, cybersecurity, applied research, and entrepreneurial execution."
      actions={
        <Link
          href="/founders"
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Meet Our Founders <ArrowRight className="h-4 w-4" />
        </Link>
      }
    >
      {/* Mission & Identity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-16">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-panel rounded-3xl p-7 sm:p-9 space-y-4"
        >
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/20 text-violet-300 border border-violet-500/30">
            <Compass className="h-5 w-5" />
          </div>
          <h2 className="font-display text-2xl font-bold">Our Mission</h2>
          <p className="text-sm sm:text-base text-muted leading-relaxed">
            To bridge ambitious ideas and resilient engineering. We don&apos;t
            build slide-ware—we ship working software, train practical AI
            pipelines, fortify IoT and network infrastructure, and test ourselves
            under high-pressure hackathon and research environments.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-panel rounded-3xl p-7 sm:p-9 space-y-4"
        >
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
            <Sparkles className="h-5 w-5" />
          </div>
          <h2 className="font-display text-2xl font-bold">Our Culture</h2>
          <p className="text-sm sm:text-base text-muted leading-relaxed">
            Futuristic, experimental, and execution-obsessed. Every member
            carries a digital team identity, contributes across live Operations,
            and collaborates openly across six specialized departments.
          </p>
        </motion.div>
      </div>

      {/* Innovation Timeline */}
      <GsapReveal className="mb-20">
        <div className="mb-8">
          <span className="font-mono text-xs uppercase tracking-[0.25em] text-cyan-400">
            Evolution
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
            Innovation Timeline
          </h2>
        </div>

        <div className="relative border-l border-violet-500/35 pl-6 sm:pl-8 space-y-8 ml-2">
          {TIMELINE.map((item, idx) => (
            <motion.div
              key={item.phase}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1 }}
              className="relative glass-card rounded-2xl p-6"
            >
              <span className="absolute -left-[33px] sm:-left-[41px] top-6 flex h-4 w-4 items-center justify-center rounded-full bg-violet-500 shadow-[0_0_14px_#8b5cf6]">
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
              </span>
              <span className="font-mono text-xs uppercase tracking-widest text-cyan-400">
                {item.phase}
              </span>
              <h3 className="font-display text-xl font-bold mt-1">
                {item.title}
              </h3>
              <p className="text-sm text-muted mt-2 leading-relaxed">
                {item.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </GsapReveal>

      {/* Interactive Campus / Global Presence Map */}
      <GsapReveal>
        <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-violet-500/30">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <span className="font-mono text-xs uppercase tracking-[0.25em] text-cyan-400 flex items-center gap-1.5">
                <Globe2 className="h-4 w-4" />
                Presence Telemetry
              </span>
              <h2 className="font-display text-2xl font-bold mt-1">
                Interactive Campus &amp; Global Network
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {NODES.map((node) => (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setActiveNode(node)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-mono transition-all ${
                    activeNode.id === node.id
                      ? "bg-gradient-to-r from-violet-600 to-cyan-500 text-white"
                      : "border border-white/15 bg-white/5 text-muted hover:text-white"
                  }`}
                >
                  {node.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
            <div className="lg:col-span-2 relative h-72 sm:h-80 rounded-2xl border border-violet-500/20 bg-void/80 overflow-hidden cyber-grid">
              {/* Decorative radar circles */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="h-56 w-56 rounded-full border border-violet-500/20 animate-ping" />
                <div className="absolute h-80 w-80 rounded-full border border-cyan-500/15" />
              </div>

              {/* Stylized SVG World/Network Mesh */}
              <svg
                viewBox="0 0 800 400"
                className="w-full h-full opacity-40"
                aria-hidden="true"
              >
                <path
                  d="M90,140 Q220,70 360,150 T640,140"
                  fill="none"
                  stroke="url(#netGrad)"
                  strokeWidth="1.5"
                  strokeDasharray="6 6"
                />
                <path
                  d="M160,240 Q380,120 550,210 T710,160"
                  fill="none"
                  stroke="url(#netGrad)"
                  strokeWidth="1.5"
                />
                <defs>
                  <linearGradient id="netGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#8b5cf6" />
                    <stop offset="100%" stopColor="#22d3ee" />
                  </linearGradient>
                </defs>
              </svg>

              {NODES.map((node) => {
                const isSelected = activeNode.id === node.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setActiveNode(node)}
                    style={{ left: node.coords.x, top: node.coords.y }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 group"
                  >
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full transition-transform ${
                        isSelected
                          ? "scale-125 bg-cyan-400 shadow-[0_0_24px_#22d3ee]"
                          : "bg-violet-500/80 hover:scale-110"
                      }`}
                    >
                      <MapPin className="h-3 w-3 text-void" />
                    </span>
                    <span className="mt-1.5 block whitespace-nowrap rounded-md bg-void/90 border border-white/10 px-2 py-0.5 font-mono text-[10px] text-white">
                      {node.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="glass-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 font-mono text-xs text-cyan-400">
                <Terminal className="h-4 w-4" />
                ACTIVE NODE TELEMETRY
              </div>
              <h3 className="font-display text-xl font-bold">
                {activeNode.label}
              </h3>
              <p className="text-sm text-muted leading-relaxed">
                {activeNode.detail}
              </p>
              <div className="pt-2 grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="rounded-xl bg-white/5 p-3 border border-white/10">
                  <Cpu className="h-4 w-4 text-violet-400 mb-1" />
                  6 Departments
                </div>
                <div className="rounded-xl bg-white/5 p-3 border border-white/10">
                  <ShieldCheck className="h-4 w-4 text-cyan-400 mb-1" />
                  Verified Ops
                </div>
              </div>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-300 hover:text-cyan-300"
              >
                Connect with this hub <Zap className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </GsapReveal>
    </PageShell>
  );
}
