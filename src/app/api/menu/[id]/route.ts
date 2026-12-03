import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession } from "@/lib/auth";

const ALLOWED_CATEGORIES = new Set(["drinks", "snacks", "bakery"]);

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getStaffSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id: rawId } = await context.params;
    const id = Number(rawId);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "Invalid menu item ID." }, { status: 400 });
    }

    const existing = await prisma.menuItem.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Menu item not found." }, { status: 404 });
    }

    const body = await req.json();
    const data: {
      name?: string;
      category?: string;
      price?: number;
      tag?: string;
      description?: string;
      isAvailable?: boolean;
    } = {};

    if (typeof body.name === "string") {
      const name = body.name.trim();
      if (name.length < 2) {
        return NextResponse.json(
          { error: "Item name must be at least 2 characters." },
          { status: 400 }
        );
      }
      data.name = name;
    }

    if (typeof body.category === "string") {
      const category = body.category.trim();
      if (!ALLOWED_CATEGORIES.has(category)) {
        return NextResponse.json(
          { error: "Category must be drinks, snacks, or bakery." },
          { status: 400 }
        );
      }
      data.category = category;
    }

    if (body.price !== undefined) {
      const price = Number(body.price);
      if (!Number.isInteger(price) || price <= 0 || price > 10000) {
        return NextResponse.json(
          { error: "Price must be a valid whole INR amount (₹1 – ₹10,000)." },
          { status: 400 }
        );
      }
      data.price = price;
    }

    if (typeof body.tag === "string") {
      const tag = body.tag.trim();
      if (!tag) {
        return NextResponse.json({ error: "Tag cannot be empty." }, { status: 400 });
      }
      data.tag = tag;
    }

    if (typeof body.description === "string") {
      const description = body.description.trim();
      if (!description) {
        return NextResponse.json(
          { error: "Description cannot be empty." },
          { status: 400 }
        );
      }
      data.description = description;
    }

    if (typeof body.isAvailable === "boolean") {
      data.isAvailable = body.isAvailable;
    }

    const item = await prisma.menuItem.update({
      where: { id },
      data,
    });

    return NextResponse.json({ item });
  } catch (err) {
    console.error("PATCH /api/menu/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update menu item." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getStaffSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id: rawId } = await context.params;
    const id = Number(rawId);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ error: "Invalid menu item ID." }, { status: 400 });
    }

    await prisma.menuItem.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("DELETE /api/menu/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to delete menu item." },
      { status: 500 }
    );
  }
}
