import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const session = await getSession();
  if (!session) {
    redirect("/admin/login");
  }

  const sp = await searchParams;

  return (
    <AdminDashboardClient
      currentUser={session}
      initialTab={sp.tab || "overview"}
    />
  );
}
