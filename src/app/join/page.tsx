import { PageShell } from "@/components/layout/PageShell";
import { JoinFormClient } from "@/components/join/JoinFormClient";
import { getSiteSettingsMap } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function JoinPage() {
  const settings = await getSiteSettingsMap();
  const recruitmentOpen = settings.recruitmentOpen !== "false";

  return (
    <PageShell
      badge="Recruitment Portal"
      title="Join Our Team"
      subtitle="Apply to collaborate with Gradient Descendants across Software Development, AI/ML, Cybersecurity, Research, Design, and Operations."
    >
      <JoinFormClient
        recruitmentOpen={recruitmentOpen}
        recruitmentNotice={settings.recruitmentNotice || ""}
      />
    </PageShell>
  );
}
