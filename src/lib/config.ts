import { prisma } from "@/lib/prisma";

export const DEFAULT_MAP_EMBED_URL =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3887.985595601389!2d77.63821577507645!3d12.972773987342725!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bae16a418770391%3A0xb50f46b826501036!2s12th%20Main%20Rd%2C%20HAL%202nd%20Stage%2C%20Indiranagar%2C%20Bengaluru%2C%20Karnataka%20560038!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin";

export async function getOrCreateCafeConfig() {
  return prisma.cafeConfig.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      cafeName: "The Roast & Crumb",
      tagline: "Chai • Kaapi • Bakery",
      whatsappNumber: "919876543210",
      address:
        "742, 12th Main Road, HAL 2nd Stage, Indiranagar, Bengaluru, Karnataka 560038",
      hours: "Monday – Sunday, 7:00 AM to 10:30 PM",
      mapEmbedUrl: DEFAULT_MAP_EMBED_URL,
    },
  });
}
