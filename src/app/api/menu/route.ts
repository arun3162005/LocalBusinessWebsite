import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession } from "@/lib/auth";

const ALLOWED_CATEGORIES = new Set(["drinks", "snacks", "bakery"]);

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const availableOnly = searchParams.get("availableOnly") === "true";

    const where: { category?: string; isAvailable?: boolean } = {};
    if (category && category !== "all" && ALLOWED_CATEGORIES.has(category)) {
      where.category = category;
    }
    if (availableOnly) {
      where.isAvailable = true;
    }

    const items = await prisma.menuItem.findMany({
      where,
      orderBy: [{ id: "asc" }],
    });

    return NextResponse.json({ items });
  } catch (err) {
    console.error("GET /api/menu error:", err);
    return NextResponse.json(
      { error: "Failed to load menu items." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const session = await getStaffSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const category =
      typeof body.category === "string" ? body.category.trim() : "";
    const price = Number(body.price);
    const tag = typeof body.tag === "string" ? body.tag.trim() : "";
    const description =
      typeof body.description === "string" ? body.description.trim() : "";
    const isAvailable =
      typeof body.isAvailable === "boolean" ? body.isAvailable : true;

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: "Item name must be at least 2 characters." },
        { status: 400 }
      );
    }
    if (!ALLOWED_CATEGORIES.has(category)) {
      return NextResponse.json(
        { error: "Category must be drinks, snacks, or bakery." },
        { status: 400 }
      );
    }
    if (!Number.isInteger(price) || price <= 0 || price > 10000) {
      return NextResponse.json(
        { error: "Price must be a valid whole INR amount (₹1 – ₹10,000)." },
        { status: 400 }
      );
    }
    if (!tag || !description) {
      return NextResponse.json(
        { error: "Tag and description are required." },
        { status: 400 }
      );
    }

    const item = await prisma.menuItem.create({
      data: {
        name,
        category,
        price,
        tag,
        description,
        isAvailable,
      },
    });

    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    console.error("POST /api/menu error:", err);
    return NextResponse.json(
      { error: "Failed to create menu item." },
      { status: 500 }
    );
  }
}
