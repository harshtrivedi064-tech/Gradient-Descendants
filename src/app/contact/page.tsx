import { PageShell } from "@/components/layout/PageShell";
import { ContactClient } from "@/components/contact/ContactClient";
import { getSiteSettingsMap } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const settings = await getSiteSettingsMap();

  return (
    <PageShell
      badge="Communications Link"
      title="Contact Us"
      subtitle="Connect with Gradient Descendants for engineering collaborations, hackathon partnerships, research inquiries, or general questions."
    >
      <ContactClient
        contactEmail={settings.contactEmail || "contact@gradientdescendants.org"}
        locationHub={settings.locationHub || "India • Global Remote"}
      />
    </PageShell>
  );
}
