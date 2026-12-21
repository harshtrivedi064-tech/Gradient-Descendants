"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Command,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  Sun,
  X,
  ChevronDown,
  Rocket,
  Cpu,
} from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";
import { cn } from "@/lib/utils";

interface SearchResult {
  type: string;
  title: string;
  subtitle: string;
  href: string;
}

interface NavItem {
  href: string;
  label: string;
  matchPrefixes?: string[];
  children?: Array<{ href: string; label: string }>;
}

const DESKTOP_NAV: NavItem[] = [
  { href: "/", label: "Home" },
  {
    href: "/about",
    label: "Team",
    matchPrefixes: ["/about", "/founders", "/team"],
    children: [
      { href: "/about", label: "About Us" },
      { href: "/founders", label: "Our Founders" },
      { href: "/team", label: "Team Directory" },
    ],
  },
  {
    href: "/operations",
    label: "Operations",
    matchPrefixes: ["/operations"],
    children: [
      { href: "/operations", label: "Operations Control Center" },
      { href: "/operations/upcoming", label: "Upcoming Operations" },
      { href: "/operations/past", label: "Past Operations" },
    ],
  },
  {
    href: "/projects",
    label: "Builds",
    matchPrefixes: ["/projects", "/hackathons", "/innovation-lab", "/achievements"],
    children: [
      { href: "/projects", label: "Projects" },
      { href: "/hackathons", label: "Hackathons" },
      { href: "/innovation-lab", label: "Innovation Lab" },
      { href: "/achievements", label: "Achievements" },
    ],
  },
  { href: "/blog", label: "Blog" },
  { href: "/join", label: "Join Us" },
  { href: "/contact", label: "Contact" },
];

const MOBILE_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/founders", label: "Our Founders" },
  { href: "/team", label: "Our Team" },
  { href: "/operations", label: "Operations" },
  { href: "/operations/upcoming", label: "Upcoming Ops" },
  { href: "/operations/past", label: "Past Ops" },
  { href: "/hackathons", label: "Hackathons" },
  { href: "/projects", label: "Projects" },
  { href: "/innovation-lab", label: "Innovation Lab" },
  { href: "/achievements", label: "Achievements" },
  { href: "/blog", label: "Blog & Notices" },
  { href: "/join", label: "Join Our Team" },
  { href: "/contact", label: "Contact Us" },
];

export function Navbar({ commandStatus = "OPERATIONAL" }: { commandStatus?: string }) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setOpenMenu(null);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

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

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
          scrolled
            ? "glass-panel border-b border-violet-500/20 py-2.5"
            : "bg-transparent py-4"
        )}
      >
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-8 gap-3">
          {/* Brand Logo */}
          <Link href="/" className="group flex items-center gap-2.5 shrink-0">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-violet-500/40 bg-gradient-to-br from-violet-600/30 via-indigo-600/20 to-cyan-500/30 shadow-[0_0_20px_rgba(139,92,246,0.3)] group-hover:shadow-[0_0_28px_rgba(56,189,248,0.5)] transition-all">
              <Cpu className="h-4 w-4 text-violet-300 group-hover:text-cyan-300 transition-colors" />
            </div>
            <div className="flex flex-col">
              <span className="font-display text-sm sm:text-base font-extrabold tracking-wider gradient-text leading-none">
                GRADIENT DESCENDANTS
              </span>
              <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-cyan-400/80 flex items-center gap-1 mt-0.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {commandStatus}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-1 rounded-full border border-violet-500/20 bg-obsidian/65 px-2.5 py-1.5 backdrop-blur-md"
          >
            {DESKTOP_NAV.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : item.matchPrefixes
                  ? item.matchPrefixes.some((p) => pathname.startsWith(p))
                  : pathname.startsWith(item.href);

              if (item.children) {
                const isOpen = openMenu === item.label;
                return (
                  <div
                    key={item.label}
                    className="relative"
                    onMouseEnter={() => setOpenMenu(item.label)}
                    onMouseLeave={() => setOpenMenu(null)}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenMenu(isOpen ? null : item.label)}
                      className={cn(
                        "flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap",
                        active
                          ? "bg-gradient-to-r from-violet-600/85 to-blue-600/85 text-white shadow-[0_0_16px_rgba(139,92,246,0.45)]"
                          : "text-slate-300 hover:text-white hover:bg-white/5"
                      )}
                    >
                      {item.label}
                      <ChevronDown className="h-3 w-3" />
                    </button>

                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 6 }}
                          className="absolute left-0 top-full mt-2 w-56 rounded-xl glass-panel p-1.5 shadow-2xl"
                        >
                          {item.children.map((sub) => (
                            <Link
                              key={sub.href}
                              href={sub.href}
                              className={cn(
                                "block rounded-lg px-3 py-2 text-xs font-medium transition-colors",
                                pathname === sub.href
                                  ? "bg-violet-600/30 text-violet-200"
                                  : "text-slate-300 hover:bg-white/5 hover:text-white"
                              )}
                            >
                              {sub.label}
                            </Link>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap",
                    active
                      ? "bg-gradient-to-r from-violet-600/85 to-blue-600/85 text-white shadow-[0_0_16px_rgba(139,92,246,0.45)]"
                      : "text-slate-300 hover:text-white hover:bg-white/5"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Open global search"
              className="flex items-center gap-2 rounded-full border border-violet-500/25 bg-white/5 px-3 py-1.5 text-xs text-slate-300 hover:border-cyan-400/50 hover:text-white transition-all"
            >
              <Search className="h-3.5 w-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Search</span>
              <kbd className="hidden xl:inline-flex items-center gap-0.5 rounded border border-white/15 bg-black/30 px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                <Command className="h-2.5 w-2.5" />K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-violet-500/25 bg-white/5 text-slate-300 hover:border-violet-400/60 hover:text-white transition-all"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4 text-amber-300" />
              ) : (
                <Moon className="h-4 w-4 text-indigo-600" />
              )}
            </button>

            <Link
              href="/admin"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-violet-500/40 bg-violet-600/20 px-3 py-1.5 text-xs font-semibold text-violet-200 hover:bg-violet-600/40 transition-all"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-cyan-300" />
              Admin
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="lg:hidden flex h-9 w-9 items-center justify-center rounded-full border border-violet-500/30 bg-white/5 text-slate-200"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="fixed inset-x-0 top-16 z-40 mx-4 rounded-2xl glass-panel p-4 shadow-2xl lg:hidden max-h-[80vh] overflow-y-auto"
          >
            <div className="grid grid-cols-2 gap-2">
              {MOBILE_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    pathname === link.href
                      ? "bg-gradient-to-r from-violet-600 to-blue-600 text-white"
                      : "bg-white/5 text-slate-200 hover:bg-white/10"
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between">
              <Link
                href="/admin"
                className="flex items-center gap-2 rounded-xl bg-violet-600/25 border border-violet-500/40 px-4 py-2 text-xs font-semibold text-violet-200"
              >
                <ShieldCheck className="h-4 w-4" />
                Command Admin
              </Link>
              <Link
                href="/join"
                className="flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-2 text-xs font-semibold text-white"
              >
                <Rocket className="h-3.5 w-3.5" />
                Join Team
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global Search Modal */}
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
                    Type at least 2 characters to search across Gradient Descendants.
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
                    className="flex items-center justify-between rounded-xl border border-transparent bg-white/5 px-3.5 py-2.5 hover:border-violet-500/40 hover:bg-violet-600/15 transition-all"
                  >
                    <div>
                      <p className="text-sm font-semibold">{r.title}</p>
                      <p className="text-xs text-muted line-clamp-1">
                        {r.subtitle}
                      </p>
                    </div>
                    <span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-0.5 font-mono text-[10px] uppercase text-cyan-300">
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
