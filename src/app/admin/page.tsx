import { getStaffSession } from "@/lib/auth";
import { getOrCreateCafeConfig } from "@/lib/config";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [session, config] = await Promise.all([
    getStaffSession(),
    getOrCreateCafeConfig(),
  ]);

  return (
    <AdminDashboardClient
      initialUser={session}
      initialConfig={{
        id: config.id,
        cafeName: config.cafeName,
        tagline: config.tagline,
        whatsappNumber: config.whatsappNumber,
        address: config.address,
        hours: config.hours,
        mapEmbedUrl: config.mapEmbedUrl,
      }}
    />
  );
}
