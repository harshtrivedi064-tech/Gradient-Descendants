"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  Award,
  Brain,
  Calendar,
  Code2,
  Command,
  Cpu,
  FlaskConical,
  FolderGit2,
  Home,
  Image as ImageIcon,
  Info,
  Mail,
  Moon,
  MoreVertical,
  Radar,
  Rocket,
  Search,
  Shield,
  ShieldCheck,
  Sparkles,
  Sun,
  Users,
  X,
  Zap,
} from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";
import { cn } from "@/lib/utils";

interface SearchResult {
  type: string;
  title: string;
  subtitle: string;
  href: string;
}

interface PrimaryNavItem {
  href: string;
  label: string;
  matchPrefixes?: string[];
}

interface GlobalMenuItem {
  label: string;
  href: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

interface GlobalMenuCategory {
  title: string;
  tag: string;
  items: GlobalMenuItem[];
}

const PRIMARY_NAV: PrimaryNavItem[] = [
  { href: "/", label: "Home" },
  {
    href: "/innovation-lab",
    label: "Innovation Lab",
    matchPrefixes: ["/innovation-lab"],
  },
  {
    href: "/projects",
    label: "Projects",
    matchPrefixes: ["/projects"],
  },
  {
    href: "/operations",
    label: "Operations",
    matchPrefixes: ["/operations", "/events", "/hackathons"],
  },
  {
    href: "/team",
    label: "Team",
    matchPrefixes: ["/team", "/founders", "/about"],
  },
];

const GLOBAL_MENU_CATEGORIES: GlobalMenuCategory[] = [
  {
    title: "Organization & Identity",
    tag: "01 // CORE",
    items: [
      {
        label: "Home",
        href: "/",
        description: "3D Command Hero, telemetry & highlights",
        icon: Home,
      },
      {
        label: "About Us",
        href: "/about",
        description: "Mission, vision & innovation timeline",
        icon: Info,
      },
      {
        label: "Our Team",
        href: "/team",
        description: "Builders directory & QR digital IDs",
        icon: Users,
      },
      {
        label: "Founders",
        href: "/founders",
        description: "Harsh Trivedi & Ayush Saxena",
        icon: ShieldCheck,
      },
      {
        label: "Contact Us",
        href: "/contact",
        description: "Collaborations, partnerships & inquiries",
        icon: Mail,
      },
    ],
  },
  {
    title: "Innovation Lab Tracks",
    tag: "02 // R&D LAB",
    items: [
      {
        label: "Innovation Lab",
        href: "/innovation-lab",
        description: "3D interactive research & future systems studio",
        icon: FlaskConical,
        badge: "3D Lab",
      },
      {
        label: "AI & Machine Learning",
        href: "/innovation-lab?track=ai-ml",
        description: "Applied inference, triage & intelligent workflows",
        icon: Brain,
      },
      {
        label: "Cybersecurity",
        href: "/innovation-lab?track=cybersecurity",
        description: "IoT threat telemetry & edge defense systems",
        icon: Shield,
      },
      {
        label: "Software Development",
        href: "/innovation-lab?track=software-engineering",
        description: "Resilient cloud APIs, architectures & web platforms",
        icon: Code2,
      },
      {
        label: "Research & Development",
        href: "/innovation-lab?track=research-development",
        description: "Experimental engineering & innovation pipeline",
        icon: Cpu,
      },
    ],
  },
  {
    title: "Operations & Arena",
    tag: "03 // MISSIONS",
    items: [
      {
        label: "Operations",
        href: "/operations",
        description: "Mission command control & status monitors",
        icon: Radar,
      },
      {
        label: "Upcoming Activities",
        href: "/operations/upcoming",
        description: "Scheduled launches, sprints & countdowns",
        icon: Rocket,
      },
      {
        label: "Past Activities",
        href: "/operations/past",
        description: "Completed builds & retrospective archives",
        icon: Activity,
      },
      {
        label: "Hackathons",
        href: "/hackathons",
        description: "HackIndia, 13th Protocola & sprint records",
        icon: Zap,
      },
      {
        label: "Events",
        href: "/events",
        description: "Unified schedule of workshops & competitions",
        icon: Calendar,
      },
    ],
  },
  {
    title: "Builds, Proof & Recruitment",
    tag: "04 // OUTPUTS",
    items: [
      {
        label: "Projects",
        href: "/projects",
        description: "SehatSetu, Campus Connect & IOT Security",
        icon: FolderGit2,
      },
      {
        label: "Achievements",
        href: "/achievements",
        description: "Verified milestones & recognition wall",
        icon: Award,
      },
      {
        label: "Gallery",
        href: "/gallery",
        description: "Field media, hackathon snapshots & demos",
        icon: ImageIcon,
      },
      {
        label: "Blog & Announcements",
        href: "/blog",
        description: "Engineering dispatches & official notices",
        icon: Sparkles,
      },
      {
        label: "Join Our Team",
        href: "/join",
        description: "Apply to join Gradient Descendants squads",
        icon: Rocket,
        badge: "Recruiting",
      },
    ],
  },
];

export function Navbar({ commandStatus = "OPERATIONAL" }: { commandStatus?: string }) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [globalMenuOpen, setGlobalMenuOpen] = useState(false);
  const [menuQuery, setMenuQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [menuDbResults, setMenuDbResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuSearchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setGlobalMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setGlobalMenuOpen(false);
        setSearchOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
        setGlobalMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (globalMenuOpen) {
      document.body.style.overflow = "hidden";
      const t = setTimeout(() => menuSearchRef.current?.focus(), 120);
      return () => {
        clearTimeout(t);
        document.body.style.overflow = "";
      };
    }
    document.body.style.overflow = "";
  }, [globalMenuOpen]);

  // Global Cmd+K search
  useEffect(() => {
    if (!searchOpen) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal }
        );
        const data = await res.json();
        setResults(data.results || []);
      } catch {
        // ignore abort
      } finally {
        setSearching(false);
      }
    }, 220);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, searchOpen]);

  // Three-dot Mega-Menu live DB search
  useEffect(() => {
    if (!globalMenuOpen) return;
    const trimmed = menuQuery.trim();
    if (trimmed.length < 2) {
      setMenuDbResults([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal }
        );
        const data = await res.json();
        setMenuDbResults(data.results || []);
      } catch {
        // ignore
      }
    }, 220);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [menuQuery, globalMenuOpen]);

  const filteredCategories = useMemo(() => {
    const q = menuQuery.trim().toLowerCase();
    if (!q) return GLOBAL_MENU_CATEGORIES;
    return GLOBAL_MENU_CATEGORIES.map((cat) => ({
      ...cat,
      items: cat.items.filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          cat.title.toLowerCase().includes(q)
      ),
    })).filter((cat) => cat.items.length > 0);
  }, [menuQuery]);

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
          scrolled
            ? "glass-panel border-b border-violet-500/25 py-2.5"
            : "bg-gradient-to-b from-void/85 via-void/40 to-transparent py-3.5"
        )}
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-3.5 sm:px-6 lg:px-8 gap-2 sm:gap-4">
          {/* Brand Mark */}
          <Link
            href="/"
            className="group flex items-center gap-2.5 min-w-0 shrink"
          >
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-violet-500/45 bg-gradient-to-br from-violet-600/35 via-indigo-600/25 to-cyan-500/30 shadow-[0_0_20px_rgba(139,92,246,0.3)] group-hover:shadow-[0_0_28px_rgba(56,189,248,0.5)] transition-all">
              <Cpu className="h-4 w-4 text-violet-200 group-hover:text-cyan-300 transition-colors" />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-display text-xs sm:text-sm xl:text-base font-extrabold tracking-wider gradient-text leading-none whitespace-nowrap">
                GRADIENT DESCENDANTS
              </span>
              <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-cyan-400/85 flex items-center gap-1 mt-0.5 truncate">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400 animate-pulse" />
                <span className="truncate">{commandStatus}</span>
              </span>
            </div>
          </Link>

          {/* Clean Uncluttered Primary Navigation */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-0.5 xl:gap-1 rounded-full border border-violet-500/25 bg-obsidian/70 px-1.5 xl:px-2 py-1.5 backdrop-blur-xl shadow-lg shrink-0"
          >
            {PRIMARY_NAV.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : item.matchPrefixes
                  ? item.matchPrefixes.some((p) => pathname.startsWith(p))
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-full px-2.5 xl:px-3.5 py-1.5 text-xs font-medium transition-all whitespace-nowrap",
                    active
                      ? "bg-gradient-to-r from-violet-600/90 to-blue-600/90 text-white shadow-[0_0_18px_rgba(139,92,246,0.45)]"
                      : "text-slate-300 hover:text-white hover:bg-white/5"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls + Three-Dot Global Feature Menu */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Open global search"
              className="flex h-9 w-9 sm:w-auto sm:px-3 items-center justify-center gap-2 rounded-full border border-violet-500/25 bg-white/5 text-xs text-slate-300 hover:border-cyan-400/50 hover:text-white transition-all"
            >
              <Search className="h-3.5 w-3.5 text-cyan-400" />
              <span className="hidden md:inline">Search</span>
              <kbd className="hidden xl:inline-flex items-center gap-0.5 rounded border border-white/15 bg-black/30 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                <Command className="h-2.5 w-2.5" />K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-violet-500/25 bg-white/5 text-slate-300 hover:border-violet-400/60 hover:text-white transition-all"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4 text-amber-300" />
              ) : (
                <Moon className="h-4 w-4 text-indigo-600" />
              )}
            </button>

            <Link
              href="/admin"
              className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-full border border-violet-500/40 bg-violet-600/20 px-3 text-xs font-semibold text-violet-200 hover:bg-violet-600/40 transition-all"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-cyan-300" />
              <span className="hidden md:inline">Portal</span>
            </Link>

            {/* SIGNATURE THREE-DOT GLOBAL FEATURE MENU TRIGGER */}
            <button
              type="button"
              onClick={() => setGlobalMenuOpen((v) => !v)}
              aria-expanded={globalMenuOpen}
              aria-controls="gd-global-menu"
              aria-label="Open Three-Dot Global Feature Menu"
              className={cn(
                "flex h-9 items-center gap-1.5 rounded-full border px-2.5 sm:px-3.5 text-xs font-mono uppercase tracking-wider transition-all",
                globalMenuOpen
                  ? "border-cyan-400 bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-[0_0_24px_rgba(56,189,248,0.45)]"
                  : "border-cyan-400/35 bg-obsidian/80 text-cyan-200 hover:border-cyan-300 hover:bg-cyan-500/15"
              )}
            >
              {globalMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <MoreVertical className="h-4 w-4 text-cyan-300" />
              )}
              <span className="hidden sm:inline">Menu</span>
            </button>
          </div>
        </div>
      </header>

      {/* ==================== THREE-DOT GLOBAL FEATURE MEGA-MENU ==================== */}
      <AnimatePresence>
        {globalMenuOpen && (
          <motion.div
            id="gd-global-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Gradient Descendants Global Navigation"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[70] bg-[#03040a]/92 backdrop-blur-2xl overflow-y-auto pt-20 pb-12 px-4 sm:px-6 lg:px-10"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none fixed inset-0 cyber-grid opacity-40"
            />

            <div className="relative mx-auto max-w-7xl space-y-8">
              {/* Top Bar inside Mega Menu: Search + Close */}
              <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-panel cyber-border rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 flex-1">
                  <Search className="h-4 w-4 text-cyan-400 shrink-0" />
                  <input
                    ref={menuSearchRef}
                    value={menuQuery}
                    onChange={(e) => setMenuQuery(e.target.value)}
                    placeholder="Filter sections, lab tracks, projects, or hackathons..."
                    className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                  />
                  {menuQuery && (
                    <button
                      type="button"
                      onClick={() => setMenuQuery("")}
                      className="rounded-lg px-2 py-1 font-mono text-[10px] text-slate-400 hover:text-white"
                    >
                      Clear
                    </button>
                  )}
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-white/10">
                  <Link
                    href="/admin"
                    onClick={() => setGlobalMenuOpen(false)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/40 bg-violet-600/20 px-3.5 py-2 text-xs font-semibold text-violet-200 hover:bg-violet-600/40"
                  >
                    <ShieldCheck className="h-3.5 w-3.5 text-cyan-300" />
                    Member &amp; Admin Portal
                  </Link>
                  <button
                    type="button"
                    onClick={() => setGlobalMenuOpen(false)}
                    aria-label="Close Global Menu"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-mono text-slate-300 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                    Esc
                  </button>
                </div>
              </motion.div>

              {/* Category-Organized Destinations */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
                {filteredCategories.map((cat, catIdx) => (
                  <motion.div
                    key={cat.title}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: catIdx * 0.05 }}
                    className="glass-panel rounded-3xl p-5 space-y-4 border border-violet-500/25"
                  >
                    <div className="border-b border-white/10 pb-3">
                      <span className="font-mono text-[10px] uppercase tracking-[0.26em] text-cyan-400">
                        {cat.tag}
                      </span>
                      <h2 className="font-display text-lg font-bold mt-1">
                        {cat.title}
                      </h2>
                    </div>

                    <div className="space-y-1.5">
                      {cat.items.map((item) => {
                        const Icon = item.icon;
                        const active =
                          item.href === "/"
                            ? pathname === "/"
                            : pathname === item.href;
                        return (
                          <Link
                            key={item.href + item.label}
                            href={item.href}
                            onClick={() => setGlobalMenuOpen(false)}
                            className={cn(
                              "group flex items-start gap-3 rounded-2xl p-2.5 transition-all min-h-[48px]",
                              active
                                ? "bg-gradient-to-r from-violet-600/35 to-cyan-500/20 border border-cyan-400/40"
                                : "border border-transparent hover:border-violet-500/35 hover:bg-white/5"
                            )}
                          >
                            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-violet-500/30 bg-violet-500/15 text-cyan-300 group-hover:scale-105 transition-transform">
                              <Icon className="h-4 w-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-sm font-semibold group-hover:text-cyan-200 transition-colors truncate">
                                  {item.label}
                                </span>
                                {item.badge ? (
                                  <span className="rounded-full border border-cyan-400/35 bg-cyan-400/10 px-2 py-0.5 font-mono text-[9px] uppercase text-cyan-300">
                                    {item.badge}
                                  </span>
                                ) : (
                                  <ArrowUpRight className="h-3.5 w-3.5 text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                                )}
                              </div>
                              <p className="text-[11px] text-muted line-clamp-1 mt-0.5">
                                {item.description}
                              </p>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Live DB Matches inside Mega-Menu when searching */}
              {menuDbResults.length > 0 && (
                <div className="glass-panel rounded-2xl p-5 space-y-3 border border-cyan-400/30">
                  <p className="font-mono text-xs uppercase tracking-widest text-cyan-300">
                    Matching Live Database Records
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {menuDbResults.map((res, idx) => (
                      <Link
                        key={`${res.href}-${idx}`}
                        href={res.href}
                        onClick={() => setGlobalMenuOpen(false)}
                        className="rounded-xl border border-white/10 bg-white/5 p-3 hover:border-cyan-400/50 transition-all flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-semibold truncate">
                            {res.title}
                          </p>
                          <p className="text-xs text-muted truncate">
                            {res.subtitle}
                          </p>
                        </div>
                        <span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2 py-0.5 font-mono text-[10px] text-cyan-300 shrink-0">
                          {res.type}
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 text-center sm:text-left font-mono text-[11px] text-slate-400">
                <span>GRADIENT DESCENDANTS // WE DON&apos;T FOLLOW THE FUTURE. WE ENGINEER IT.</span>
                <span>Press ESC to return</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ==================== GLOBAL COMMAND SEARCH MODAL (CMD+K) ==================== */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSearchOpen(false)}
            className="fixed inset-0 z-[80] flex items-start justify-center bg-black/75 backdrop-blur-md pt-24 px-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -10 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xl rounded-2xl glass-panel border border-violet-500/40 p-4 shadow-2xl"
            >
              <div className="flex items-center gap-3 border-b border-white/10 pb-3">
                <Search className="h-4 w-4 text-cyan-400" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search projects, operations, hackathons, team, or blog..."
                  className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close global search"
                  className="rounded-lg p-1 text-slate-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 max-h-80 overflow-y-auto space-y-1.5">
                {searching && (
                  <p className="py-6 text-center font-mono text-xs text-slate-400">
                    Scanning command database...
                  </p>
                )}
                {!searching && query.trim().length < 2 && (
                  <p className="py-6 text-center font-mono text-xs text-slate-400">
                    Type at least 2 characters to search across Gradient
                    Descendants.
                  </p>
                )}
                {!searching &&
                  query.trim().length >= 2 &&
                  results.length === 0 && (
                    <p className="py-6 text-center font-mono text-xs text-slate-400">
                      No matching records found.
                    </p>
                  )}
                {results.map((r, idx) => (
                  <Link
                    key={`${r.href}-${idx}`}
                    href={r.href}
                    onClick={() => setSearchOpen(false)}
                    className="flex items-center justify-between gap-3 rounded-xl border border-transparent bg-white/5 px-3.5 py-2.5 hover:border-violet-500/40 hover:bg-violet-600/15 transition-all"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold truncate">{r.title}</p>
                      <p className="text-xs text-muted line-clamp-1">
                        {r.subtitle}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-0.5 font-mono text-[10px] uppercase text-cyan-300">
                      {r.type}
                    </span>
                  </Link>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
