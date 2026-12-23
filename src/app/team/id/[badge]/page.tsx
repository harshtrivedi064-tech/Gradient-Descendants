import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PageShell } from "@/components/layout/PageShell";
import { DigitalIdCard } from "@/components/team/DigitalIdCard";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function VerifiedMemberIdPage({
  params,
}: {
  params: Promise<{ badge: string }>;
}) {
  const { badge } = await params;
  const decoded = decodeURIComponent(badge);

  const member = await prisma.teamMember
    .findFirst({
      where: {
        OR: [
          { badgeCode: { equals: decoded, mode: "insensitive" } },
          { slug: { equals: decoded, mode: "insensitive" } },
          { id: decoded },
        ],
      },
    })
    .catch(() => null);

  if (!member) notFound();

  return (
    <PageShell
      badge="QR Credential Verification"
      title="Verified Digital Identity"
      subtitle="Live credential check queried directly from the Gradient Descendants PostgreSQL directory."
      actions={
        <Link
          href="/team"
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-mono hover:bg-white/10"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Team Directory
        </Link>
      }
    >
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="glass-panel rounded-2xl p-4 flex items-center gap-3 border border-emerald-500/35 bg-emerald-500/10">
          <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0" />
          <p className="text-xs sm:text-sm text-emerald-200">
            {member.active
              ? `Active verified member of Gradient Descendants (${member.badgeCode || member.slug}).`
              : `This member credential (${member.badgeCode || member.slug}) is currently marked inactive.`}
          </p>
        </div>

        <DigitalIdCard
          showVerifyLink={false}
          member={{
            ...member,
            joiningDate: member.joiningDate.toISOString(),
          }}
        />
      </div>
    </PageShell>
  );
}
