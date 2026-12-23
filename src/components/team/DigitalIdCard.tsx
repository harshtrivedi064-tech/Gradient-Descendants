"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  BadgeCheck,
  Check,
  Copy,
  Download,
  ExternalLink,
  Github,
  Linkedin,
  QrCode,
  ShieldCheck,
} from "lucide-react";
import { DEPARTMENT_LABELS, formatDate } from "@/lib/utils";

export interface DigitalIdMember {
  id: string;
  slug: string;
  name: string;
  imageUrl: string | null;
  designation: string;
  department: string;
  roleType: string;
  skills: string[];
  bio: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
  portfolioUrl: string | null;
  joiningDate: string;
  badgeCode: string | null;
  active?: boolean;
}

export function DigitalIdCard({
  member,
  showVerifyLink = true,
}: {
  member: DigitalIdMember;
  showVerifyLink?: boolean;
}) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);

  const badgeOrSlug = member.badgeCode || member.slug;
  const verifyPath = `/team/id/${encodeURIComponent(badgeOrSlug)}`;

  const [verifyUrl, setVerifyUrl] = useState(verifyPath);

  useEffect(() => {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    const fullUrl = `${origin}${verifyPath}`;
    setVerifyUrl(fullUrl);

    QRCode.toDataURL(fullUrl, {
      width: 220,
      margin: 1,
      errorCorrectionLevel: "M",
      color: {
        dark: "#090d1f",
        light: "#ffffff",
      },
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => {});
  }, [verifyPath]);

  const copyVerifyLink = async () => {
    try {
      await navigator.clipboard.writeText(verifyUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const downloadPng = async () => {
    if (!qrDataUrl) return;
    const canvas = document.createElement("canvas");
    canvas.width = 960;
    canvas.height = 580;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, 960, 580);
    bg.addColorStop(0, "#090d1f");
    bg.addColorStop(0.55, "#111638");
    bg.addColorStop(1, "#071326");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 960, 580);

    // Outer border
    ctx.strokeStyle = "#8b5cf6";
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, 924, 544);

    // Header bar
    ctx.fillStyle = "#22d3ee";
    ctx.font = "bold 18px monospace";
    ctx.fillText("GRADIENT DESCENDANTS  •  OFFICIAL DIGITAL CREDENTIAL", 48, 66);

    ctx.fillStyle = "#c4b5fd";
    ctx.font = "bold 20px monospace";
    ctx.fillText(`ID: ${member.badgeCode || "GD-MEMBER"}`, 48, 98);

    // Divider
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(48, 120);
    ctx.lineTo(912, 120);
    ctx.stroke();

    // Avatar
    const drawTextContent = () => {
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 36px sans-serif";
      ctx.fillText(member.name, 210, 195);

      ctx.fillStyle = "#22d3ee";
      ctx.font = "bold 22px sans-serif";
      ctx.fillText(member.designation, 210, 232);

      ctx.fillStyle = "#cbd5e1";
      ctx.font = "18px monospace";
      ctx.fillText(
        `${DEPARTMENT_LABELS[member.department] || member.department}  •  ${
          member.roleType
        }`,
        210,
        266
      );

      // Skills
      ctx.fillStyle = "#c4b5fd";
      ctx.font = "bold 16px monospace";
      ctx.fillText("CORE SKILLS:", 48, 340);
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "18px sans-serif";
      const skillsStr =
        member.skills.slice(0, 6).join("  •  ") || "Engineering & Innovation";
      ctx.fillText(skillsStr.slice(0, 56), 48, 372);

      // Footer
      ctx.fillStyle = "#94a3b8";
      ctx.font = "16px monospace";
      ctx.fillText(
        `ACTIVE SINCE: ${formatDate(member.joiningDate)}`,
        48,
        518
      );
      ctx.fillStyle = "#34d399";
      ctx.fillText("STATUS: VERIFIED", 48, 488);
    };

    const loadImg = (src: string) =>
      new Promise<HTMLImageElement>((resolve, reject) => {
        const im = new Image();
        im.crossOrigin = "anonymous";
        im.onload = () => resolve(im);
        im.onerror = reject;
        im.src = src;
      });

    if (member.imageUrl) {
      try {
        const avatar = await loadImg(member.imageUrl);
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(48, 152, 136, 136, 20);
        ctx.clip();
        ctx.drawImage(avatar, 48, 152, 136, 136);
        ctx.restore();
        ctx.strokeStyle = "#22d3ee";
        ctx.lineWidth = 3;
        ctx.strokeRect(48, 152, 136, 136);
      } catch {
        ctx.fillStyle = "#312e81";
        ctx.fillRect(48, 152, 136, 136);
      }
    } else {
      ctx.fillStyle = "#312e81";
      ctx.fillRect(48, 152, 136, 136);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 46px sans-serif";
      const initials = member.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2);
      ctx.fillText(initials, 84, 236);
    }

    drawTextContent();

    // QR box on right
    try {
      const qrImg = await loadImg(qrDataUrl);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(700, 310, 212, 224);
      ctx.drawImage(qrImg, 712, 320, 188, 188);
      ctx.fillStyle = "#0f172a";
      ctx.font = "bold 13px monospace";
      ctx.fillText("SCAN TO VERIFY", 748, 524);
    } catch {}

    const link = document.createElement("a");
    link.download = `${(member.badgeCode || member.slug).toLowerCase()}-id-card.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <div className="relative w-full rounded-3xl border border-violet-500/50 bg-gradient-to-br from-[#0b0f26] via-[#090d1f] to-[#0f172a] p-6 sm:p-7 shadow-[0_0_60px_rgba(139,92,246,0.4)] text-white overflow-hidden">
      {/* Subtle Holographic Top Accent */}
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-violet-500 via-fuchsia-400 to-cyan-400" />

      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-5 gap-3">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-cyan-400 block">
            GRADIENT DESCENDANTS • DIGITAL ID
          </span>
          <div className="flex items-center gap-2 mt-1">
            <span className="font-mono text-xs font-bold text-violet-200">
              ID: {member.badgeCode || "GD-MEMBER"}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2 py-0.5 font-mono text-[9px] text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {member.active === false ? "INACTIVE" : "VERIFIED"}
            </span>
          </div>
        </div>
        <BadgeCheck className="h-7 w-7 text-cyan-400 shrink-0" />
      </div>

      {/* Main Content + QR */}
      <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center justify-between mb-5">
        <div className="flex items-center gap-4 min-w-0">
          <div className="h-20 w-20 rounded-2xl overflow-hidden border-2 border-cyan-400/60 bg-violet-500/20 flex items-center justify-center shrink-0 shadow-[0_0_24px_rgba(34,211,238,0.25)]">
            {member.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={member.imageUrl}
                alt={member.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="font-display text-2xl font-bold">
                {member.name
                  .split(" ")
                  .map((p) => p[0])
                  .join("")
                  .slice(0, 2)}
              </span>
            )}
          </div>
          <div className="min-w-0">
            <h3 className="font-display text-xl sm:text-2xl font-bold truncate">
              {member.name}
            </h3>
            <p className="text-sm text-cyan-300 font-medium">
              {member.designation}
            </p>
            <p className="font-mono text-[11px] text-slate-400 mt-1">
              {DEPARTMENT_LABELS[member.department] || member.department} •{" "}
              {member.roleType}
            </p>
          </div>
        </div>

        {/* Real Scannable QR Code */}
        <div className="shrink-0 self-center sm:self-auto flex flex-col items-center rounded-2xl bg-white p-2 shadow-lg">
          {qrDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={qrDataUrl}
              alt={`QR verification code for ${member.name}`}
              className="h-24 w-24"
            />
          ) : (
            <div className="h-24 w-24 flex items-center justify-center text-slate-900">
              <QrCode className="h-10 w-10 animate-pulse" />
            </div>
          )}
          <span className="font-mono text-[9px] font-bold tracking-wider text-slate-900 mt-1">
            SCAN TO VERIFY
          </span>
        </div>
      </div>

      {member.bio && (
        <p className="text-xs text-slate-300 leading-relaxed mb-4 line-clamp-3">
          {member.bio}
        </p>
      )}

      {member.skills.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-5">
          {member.skills.slice(0, 8).map((s) => (
            <span
              key={s}
              className="rounded-md border border-violet-500/35 bg-violet-500/15 px-2.5 py-0.5 font-mono text-[10px] text-violet-200"
            >
              {s}
            </span>
          ))}
        </div>
      )}

      {/* Actions & Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
        <div className="flex items-center gap-2">
          {member.githubUrl && (
            <a
              href={member.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg border border-white/15 bg-white/5 p-2 hover:border-violet-400"
              aria-label="GitHub"
            >
              <Github className="h-4 w-4" />
            </a>
          )}
          {member.linkedinUrl && (
            <a
              href={member.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg border border-white/15 bg-white/5 p-2 hover:border-cyan-400"
              aria-label="LinkedIn"
            >
              <Linkedin className="h-4 w-4" />
            </a>
          )}
          {member.portfolioUrl && (
            <a
              href={member.portfolioUrl}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg border border-white/15 bg-white/5 p-2 hover:border-cyan-400"
              aria-label="Portfolio"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={copyVerifyLink}
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 font-mono text-[10px] text-slate-200 hover:border-cyan-400"
          >
            {copied ? (
              <Check className="h-3 w-3 text-emerald-400" />
            ) : (
              <Copy className="h-3 w-3" />
            )}
            {copied ? "Copied" : "Copy QR Link"}
          </button>

          <button
            type="button"
            onClick={downloadPng}
            className="inline-flex items-center gap-1 rounded-lg border border-violet-500/40 bg-violet-500/20 px-2.5 py-1.5 font-mono text-[10px] text-violet-100 hover:bg-violet-500/35"
          >
            <Download className="h-3 w-3" />
            Download ID
          </button>

          {showVerifyLink && (
            <Link
              href={verifyPath}
              className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-2.5 py-1.5 font-mono text-[10px] text-cyan-200 hover:bg-cyan-500/30"
            >
              <ShieldCheck className="h-3 w-3" />
              Verify Page
            </Link>
          )}
        </div>
      </div>

      <p className="mt-3 font-mono text-[10px] text-slate-400 text-right">
        Member since {formatDate(member.joiningDate)}
      </p>
    </div>
  );
}
