import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession } from "@/lib/auth";
import { getOrCreateCafeConfig } from "@/lib/config";
import { sanitizeWhatsappNumber } from "@/lib/whatsapp";

export async function GET() {
  try {
    const config = await getOrCreateCafeConfig();
    return NextResponse.json({ config });
  } catch (err) {
    console.error("GET /api/config error:", err);
    return NextResponse.json(
      { error: "Failed to load cafe configuration." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const session = await getStaffSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const updateData: {
      cafeName?: string;
      tagline?: string;
      whatsappNumber?: string;
      address?: string;
      hours?: string;
      mapEmbedUrl?: string;
    } = {};

    if (typeof body.cafeName === "string" && body.cafeName.trim()) {
      const value = body.cafeName.trim();
      if (value.length > 100) {
        return NextResponse.json({ error: "Cafe name must be 100 characters or fewer." }, { status: 400 });
      }
      updateData.cafeName = value;
    }
    if (typeof body.tagline === "string" && body.tagline.trim()) {
      const value = body.tagline.trim();
      if (value.length > 160) {
        return NextResponse.json({ error: "Tagline must be 160 characters or fewer." }, { status: 400 });
      }
      updateData.tagline = value;
    }
    if (typeof body.whatsappNumber === "string" && body.whatsappNumber.trim()) {
      const cleaned = sanitizeWhatsappNumber(body.whatsappNumber);
      if (cleaned.length < 10 || cleaned.length > 15) {
        return NextResponse.json(
          { error: "Please enter a valid 10–15 digit WhatsApp number (e.g., 919876543210)." },
          { status: 400 }
        );
      }
      updateData.whatsappNumber = cleaned;
    }
    if (typeof body.address === "string" && body.address.trim()) {
      const value = body.address.trim();
      if (value.length > 500) {
        return NextResponse.json({ error: "Address must be 500 characters or fewer." }, { status: 400 });
      }
      updateData.address = value;
    }
    if (typeof body.hours === "string" && body.hours.trim()) {
      const value = body.hours.trim();
      if (value.length > 200) {
        return NextResponse.json({ error: "Hours must be 200 characters or fewer." }, { status: 400 });
      }
      updateData.hours = value;
    }
    if (typeof body.mapEmbedUrl === "string" && body.mapEmbedUrl.trim()) {
      let url: URL;
      try {
        url = new URL(body.mapEmbedUrl.trim());
      } catch {
        return NextResponse.json(
          { error: "Enter a valid Google Maps embed URL." },
          { status: 400 }
        );
      }
      if (
        url.protocol !== "https:" ||
        !["google.com", "www.google.com"].includes(url.hostname) ||
        !url.pathname.startsWith("/maps/embed")
      ) {
        return NextResponse.json(
          { error: "Map Embed URL must be a Google Maps embed URL." },
          { status: 400 }
        );
      }
      updateData.mapEmbedUrl = url.toString();
    }

    await getOrCreateCafeConfig();
    const config = await prisma.cafeConfig.update({
      where: { id: 1 },
      data: updateData,
    });

    return NextResponse.json({ config });
  } catch (err) {
    console.error("PATCH /api/config error:", err);
    return NextResponse.json(
      { error: "Failed to update cafe configuration." },
      { status: 500 }
    );
  }
}
