import { PrismaClient } from "@prisma/client";
import { hashSecret } from "../src/lib/crypto";

const prisma = new PrismaClient();

const DEFAULT_MAP_EMBED_URL =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3887.985595601389!2d77.63821577507645!3d12.972773987342725!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bae16a418770391%3A0xb50f46b826501036!2s12th%20Main%20Rd%2C%20HAL%202nd%20Stage%2C%20Indiranagar%2C%20Bengaluru%2C%20Karnataka%20560038!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin";

const MENU_ITEMS = [
  // Drinks (Chai & Filter Kaapi)
  {
    name: "Traditional Brass-Pot Filter Kaapi",
    category: "drinks",
    price: 60,
    tag: "House Bestseller",
    description:
      "80:20 Chikmagalur peaberry & chicory decoction frothed with farm-fresh boiled milk in a classic brass davara-tumbler.",
    isAvailable: true,
  },
  {
    name: "Kadak Masala Chai",
    category: "drinks",
    price: 45,
    tag: "Assam CTC",
    description:
      "Strong Assam tea simmered with crushed green cardamom, cloves, cinnamon, and creamy full-fat milk.",
    isAvailable: true,
  },
  {
    name: "Ginger & Tulsi Chai",
    category: "drinks",
    price: 50,
    tag: "Immunity Brew",
    description:
      "Freshly pounded adrak and garden tulsi leaves brewed slow for a soothing, aromatic kulhad cup.",
    isAvailable: true,
  },
  {
    name: "Sulaimani Lemon Tea",
    category: "drinks",
    price: 40,
    tag: "Light & Spiced",
    description:
      "Malabar-style golden black tea infused with saffron strands, crushed cardamom, mint, and a squeeze of lime.",
    isAvailable: true,
  },
  {
    name: "Cold Coffee with Vanilla Ice Cream",
    category: "drinks",
    price: 120,
    tag: "Thick & Frothy",
    description:
      "Chilled Chikmagalur espresso blended thick with cocoa, topped with a scoop of creamy vanilla bean ice cream.",
    isAvailable: true,
  },

  // Snacks (Snacks & Chaats)
  {
    name: "Bun Maska & Irani Chai Combo",
    category: "snacks",
    price: 85,
    tag: "Classic Pairing",
    description:
      "Pillow-soft tutti-frutti bakery bun generously slathered with whipped white butter, served with creamy Irani dum chai.",
    isAvailable: true,
  },
  {
    name: "Mumbai Masala Toast Sandwich",
    category: "snacks",
    price: 95,
    tag: "Street Favorite",
    description:
      "Crisp three-layer toast stuffed with spiced potato masala, beetroot, cucumber, Amul cheese, and fiery green chutney.",
    isAvailable: true,
  },
  {
    name: "Classic Samosa Chaat",
    category: "snacks",
    price: 90,
    tag: "Tangy & Crisp",
    description:
      "Crushed Punjabi aloo samosas topped with spiced ragda, whisked dahi, tamarind-date chutney, and nylon sev.",
    isAvailable: true,
  },
  {
    name: "Paneer Tikka Kathi Roll",
    category: "snacks",
    price: 140,
    tag: "Hearty Bite",
    description:
      "Char-grilled tandoori malai paneer, pickled onions, and mint mayo wrapped inside a flaky tawa paratha.",
    isAvailable: true,
  },
  {
    name: "Peri-Peri Masala Fries",
    category: "snacks",
    price: 110,
    tag: "Sharing Bowl",
    description:
      "Golden crisp potato fries tossed in our house chaat-peri-peri spice dust with creamy garlic dip.",
    isAvailable: true,
  },

  // Bakery (Bakery & Sweets)
  {
    name: "Eggless Plum & Tutti Frutti Cake",
    category: "bakery",
    price: 75,
    tag: "100% Eggless",
    description:
      "Nostalgic Iyengar-bakery style rich butter sponge studded with candied fruit peels and roasted cashews.",
    isAvailable: true,
  },
  {
    name: "Fresh Veg / Paneer Puff",
    category: "bakery",
    price: 55,
    tag: "Hot From Oven",
    description:
      "Flaky golden-baked puff pastry layers filled with spiced masala vegetables or smoky paneer bhurji.",
    isAvailable: true,
  },
  {
    name: "Osmania Biscuits 6 pcs",
    category: "bakery",
    price: 60,
    tag: "Chai Companion",
    description:
      "Melt-in-the-mouth Hyderabadi sweet-and-salty shortbread biscuits baked fresh every morning.",
    isAvailable: true,
  },
  {
    name: "Warm Gulab Jamun with Rabri",
    category: "bakery",
    price: 110,
    tag: "Chef Special",
    description:
      "Soft khoya jamuns soaked in rose-cardamom syrup, served warm over chilled saffron-pista rabri.",
    isAvailable: true,
  },
  {
    name: "Elaneer Tender Coconut Pudding",
    category: "bakery",
    price: 130,
    tag: "Kerala Special",
    description:
      "Silky chilled tender coconut milk pudding layered with delicate malai pulp and toasted almond slivers.",
    isAvailable: true,
  },
];

function daysFromNow(days: number, hour: number, minute: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, minute, 0, 0);
  return d;
}

async function main() {
  console.log("Seeding The Roast & Crumb database...");

  const isProduction = process.env.NODE_ENV === "production";
  const adminEmail =
    process.env.ADMIN_EMAIL?.trim().toLowerCase() ||
    (isProduction ? "" : "admin@roastandcrumb.in");
  const adminName =
    process.env.ADMIN_NAME?.trim() ||
    (isProduction ? "" : "Anand Iyer (Cafe Manager)");
  const adminPassword = process.env.ADMIN_PASSWORD || (isProduction ? "" : "admin123");
  const adminPin = process.env.ADMIN_PIN || (isProduction ? "" : "1234");

  if (!adminEmail || !adminName || !adminPassword || !adminPin) {
    throw new Error(
      "Production seeding requires ADMIN_EMAIL, ADMIN_NAME, ADMIN_PASSWORD, and ADMIN_PIN."
    );
  }
  if (
    isProduction &&
    (adminPassword.length < 12 || !/^\d{8,12}$/.test(adminPin))
  ) {
    throw new Error(
      "Production requires an ADMIN_PASSWORD of at least 12 characters and an 8–12 digit ADMIN_PIN."
    );
  }

  // 1. CafeConfig (singleton id: 1)
  await prisma.cafeConfig.upsert({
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

  // 2. Development gets the documented demo account; production uses private environment configuration.
  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {
      name: adminName,
      passwordHash: hashSecret(adminPassword),
      pinHash: hashSecret(adminPin),
      failedLoginAttempts: 0,
      lockedUntil: null,
    },
    create: {
      email: adminEmail,
      name: adminName,
      passwordHash: hashSecret(adminPassword),
      pinHash: hashSecret(adminPin),
      failedLoginAttempts: 0,
      lockedUntil: null,
      role: "ADMIN",
    },
  });

  // 3. MenuItem (15 items)
  const existingMenuCount = await prisma.menuItem.count();
  if (existingMenuCount === 0) {
    await prisma.menuItem.createMany({
      data: MENU_ITEMS,
    });
    console.log(`Seeded ${MENU_ITEMS.length} menu items.`);
  } else {
    console.log(`Menu already has ${existingMenuCount} items; skipping menu seed.`);
  }

  // 4. Inquiries (3 sample Indian inquiries)
  const sampleInquiries = [
    {
      referenceCode: "LD-101",
      customerName: "Vikramaditya Rao",
      phone: "+91 99001 44892",
      email: "vikram.rao@koramangalatech.in",
      inquiryType: "Office / Event Catering",
      bookingDate: daysFromNow(2, 16, 30),
      guests: 25,
      notes:
        "2 large flasks of Kadak Masala Chai (less sugar), 25 Fresh Veg / Paneer Puffs, and 4 plates Osmania Biscuits for team townhall.",
      status: "Confirmed",
    },
    {
      referenceCode: "LD-102",
      customerName: "Meera Krishnan",
      phone: "+91 98204 11905",
      email: "meera.krishnan@gmail.com",
      inquiryType: "Private Birthday High-Tea",
      bookingDate: daysFromNow(4, 17, 0),
      guests: 18,
      notes:
        "Family birthday high-tea in courtyard verandah. Live Samosa Chaat counter, Brass-Pot Filter Kaapi & Eggless Plum Cake.",
      status: "Completed",
    },
    {
      referenceCode: "LD-103",
      customerName: "Arjun Malhotra",
      phone: "+91 98450 67231",
      email: "arjun.malhotra@indiranagar.in",
      inquiryType: "Table Reservation",
      bookingDate: daysFromNow(1, 17, 30),
      guests: 4,
      notes:
        "Evening chai adda near the window. 1 Mumbai Masala Toast Sandwich in Jain preparation (no onion/garlic).",
      status: "New",
    },
  ];

  for (const inquiry of sampleInquiries) {
    await prisma.inquiry.upsert({
      where: { referenceCode: inquiry.referenceCode },
      update: {},
      create: inquiry,
    });
  }
  console.log("Seeded sample inquiries (LD-101, LD-102, LD-103).");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
