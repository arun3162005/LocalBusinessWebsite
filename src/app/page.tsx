import { prisma } from "@/lib/prisma";
import { getOrCreateCafeConfig } from "@/lib/config";
import { StorefrontClient } from "@/components/StorefrontClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [config, menuItems] = await Promise.all([
    getOrCreateCafeConfig(),
    prisma.menuItem.findMany({
      orderBy: [{ id: "asc" }],
    }),
  ]);

  const serializedConfig = {
    id: config.id,
    cafeName: config.cafeName,
    tagline: config.tagline,
    whatsappNumber: config.whatsappNumber,
    address: config.address,
    hours: config.hours,
    mapEmbedUrl: config.mapEmbedUrl,
  };

  const serializedMenu = menuItems.map((item) => ({
    id: item.id,
    name: item.name,
    category: item.category,
    price: item.price,
    tag: item.tag,
    description: item.description,
    isAvailable: item.isAvailable,
    createdAt: item.createdAt.toISOString(),
  }));

  return (
    <StorefrontClient config={serializedConfig} initialMenu={serializedMenu} />
  );
}
