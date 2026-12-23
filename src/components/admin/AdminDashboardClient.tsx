"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  Award,
  BookOpen,
  FolderGit2,
  Image as ImageIcon,
  Inbox,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
  UserPlus,
  Zap,
} from "lucide-react";
import type { SessionPayload } from "@/lib/auth";
import {
  FoundersAdminPanel,
  TeamAdminPanel,
} from "@/components/admin/panels/PeoplePanels";
import {
  HackathonsAdminPanel,
  OperationsAdminPanel,
  ProjectsAdminPanel,
} from "@/components/admin/panels/WorkPanels";
import {
  AchievementsAdminPanel,
  BlogAdminPanel,
  GalleryAdminPanel,
} from "@/components/admin/panels/ContentPanels";
import {
  ApplicationsAdminPanel,
  MessagesAdminPanel,
  SettingsAdminPanel,
} from "@/components/admin/panels/CommsSettingsPanels";
import { UsersAdminPanel } from "@/components/admin/panels/UsersAdminPanel";

const TABS = [
  { id: "overview", label: "Analytics", icon: LayoutDashboard },
  { id: "founders", label: "Founders", icon: UserCheck },
  { id: "team", label: "Team Members", icon: Users },
  { id: "operations", label: "Operations", icon: Activity },
  { id: "hackathons", label: "Hackathons", icon: Zap },
  { id: "projects", label: "Projects", icon: FolderGit2 },
  { id: "achievements", label: "Achievements", icon: Award },
  { id: "applications", label: "Applications", icon: UserPlus },
  { id: "blog", label: "Blog & Notices", icon: BookOpen },
  { id: "gallery", label: "Gallery", icon: ImageIcon },
  { id: "messages", label: "Messages", icon: Inbox },
  { id: "users", label: "Admin Accounts", icon: KeyRound },
  { id: "settings", label: "Settings", icon: Settings },
];

export function AdminDashboardClient({
  currentUser,
  initialTab = "overview",
}: {
  currentUser: SessionPayload;
  initialTab?: string;
}) {
  const router = useRouter();
  const [tab, setTab] = useState(initialTab);
  const [toast, setToast] = useState("");
  const [overview, setOverview] = useState<{
    counts: Record<string, number>;
    recentApplications: Array<Record<string, unknown>>;
    recentMessages: Array<Record<string, unknown>>;
  } | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  useEffect(() => {
    if (tab !== "overview") return;
    fetch("/api/admin/overview")
      .then((r) => r.json())
      .then((d) => setOverview(d))
      .catch(() => {});
  }, [tab]);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <main className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-[1440px] mx-auto">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-full border border-cyan-400/50 bg-obsidian px-5 py-2.5 text-xs font-mono text-cyan-200 shadow-2xl">
          {toast}
        </div>
      )}

      {/* Top Bar */}
      <div className="glass-panel rounded-2xl p-4 sm:p-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/20 border border-violet-500/40 text-cyan-300">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-xl font-extrabold gradient-text">
              Gradient Descendants Command Console
            </h1>
            <p className="font-mono text-[11px] text-muted">
              Signed in as {currentUser.name} ({currentUser.role})
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-2 rounded-full border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-mono text-rose-200 hover:bg-rose-500/25"
        >
          <LogOut className="h-3.5 w-3.5" /> Sign Out
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar Tabs */}
        <aside className="lg:col-span-3">
          <div className="glass-panel rounded-2xl p-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1.5">
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-medium transition-all text-left ${
                    active
                      ? "bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-lg"
                      : "text-slate-300 hover:bg-white/5 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </aside>

        {/* Active Module Workspace */}
        <section className="lg:col-span-9 glass-panel rounded-3xl p-5 sm:p-8 min-h-[540px]">
          {tab === "overview" && (
            <div className="space-y-8">
              <h2 className="font-display text-2xl font-bold">
                Live Organization Analytics
              </h2>
              {!overview ? (
                <p className="text-sm text-muted font-mono">
                  Loading database telemetry...
                </p>
              ) : (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                      { k: "teamCount", l: "Active Members" },
                      { k: "operationsCount", l: "Operations" },
                      { k: "projectsCount", l: "Projects" },
                      { k: "hackathonsCount", l: "Hackathons" },
                      { k: "pendingApplications", l: "Pending Apps" },
                      { k: "unreadMessages", l: "Unread Messages" },
                      { k: "blogCount", l: "Blog Posts" },
                      { k: "subscribersCount", l: "Subscribers" },
                    ].map((card) => (
                      <div
                        key={card.k}
                        className="glass-card rounded-2xl p-4 space-y-1"
                      >
                        <p className="font-mono text-[10px] uppercase text-muted">
                          {card.l}
                        </p>
                        <p className="font-display text-3xl font-extrabold gradient-text">
                          {overview.counts?.[card.k] ?? 0}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-3">
                      <h3 className="font-mono text-xs uppercase text-cyan-300">
                        Recent Applications
                      </h3>
                      {overview.recentApplications.length === 0 ? (
                        <p className="text-xs text-muted">No applications yet.</p>
                      ) : (
                        overview.recentApplications.map((a) => (
                          <div
                            key={String(a.id)}
                            className="flex justify-between text-xs border-b border-white/10 pb-2"
                          >
                            <span>{String(a.name)}</span>
                            <span className="font-mono text-violet-300">
                              {String(a.status)}
                            </span>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/5 p-5 space-y-3">
                      <h3 className="font-mono text-xs uppercase text-violet-300">
                        Recent Messages
                      </h3>
                      {overview.recentMessages.length === 0 ? (
                        <p className="text-xs text-muted">No messages yet.</p>
                      ) : (
                        overview.recentMessages.map((m) => (
                          <div
                            key={String(m.id)}
                            className="flex justify-between text-xs border-b border-white/10 pb-2"
                          >
                            <span className="truncate max-w-[180px]">
                              {String(m.subject)}
                            </span>
                            <span className="font-mono text-cyan-300">
                              {String(m.status)}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {tab === "founders" && <FoundersAdminPanel onNotify={notify} />}
          {tab === "team" && <TeamAdminPanel onNotify={notify} />}
          {tab === "operations" && <OperationsAdminPanel onNotify={notify} />}
          {tab === "hackathons" && <HackathonsAdminPanel onNotify={notify} />}
          {tab === "projects" && <ProjectsAdminPanel onNotify={notify} />}
          {tab === "achievements" && (
            <AchievementsAdminPanel onNotify={notify} />
          )}
          {tab === "applications" && (
            <ApplicationsAdminPanel onNotify={notify} />
          )}
          {tab === "blog" && <BlogAdminPanel onNotify={notify} />}
          {tab === "gallery" && <GalleryAdminPanel onNotify={notify} />}
          {tab === "messages" && <MessagesAdminPanel onNotify={notify} />}
          {tab === "users" && (
            <UsersAdminPanel
              currentUserId={currentUser.userId}
              currentUserRole={currentUser.role}
              onNotify={notify}
            />
          )}
          {tab === "settings" && <SettingsAdminPanel onNotify={notify} />}
        </section>
      </div>
    </main>
  );
}
