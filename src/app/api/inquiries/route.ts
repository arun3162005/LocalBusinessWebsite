import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getStaffSession } from "@/lib/auth";

const ALLOWED_INQUIRY_TYPES = new Set([
  "Table Reservation",
  "Office / Event Catering",
  "Private Birthday High-Tea",
]);

const ALLOWED_STATUSES = new Set([
  "New",
  "Confirmed",
  "Completed",
  "Cancelled",
]);

function generateReferenceCode(): string {
  const suffix = randomBytes(4).readUInt32BE(0).toString(36).toUpperCase();
  return `LD-${suffix.padStart(7, "0")}`;
}

export async function GET(req: NextRequest) {
  const session = await getStaffSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const q = (searchParams.get("q") || "").trim().toLowerCase();

    const allInquiries = await prisma.inquiry.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    });

    const kpis = {
      total: allInquiries.length,
      newCount: allInquiries.filter((i) => i.status === "New").length,
      confirmedCount: allInquiries.filter((i) => i.status === "Confirmed")
        .length,
      completedCount: allInquiries.filter((i) => i.status === "Completed")
        .length,
      cancelledCount: allInquiries.filter((i) => i.status === "Cancelled")
        .length,
      expectedGuests: allInquiries
        .filter((i) => i.status !== "Cancelled")
        .reduce((acc, item) => acc + item.guests, 0),
    };

    const filtered = allInquiries.filter((lead) => {
      const matchesStatus =
        !status ||
        status === "All" ||
        (ALLOWED_STATUSES.has(status) && lead.status === status);
      const matchesQuery =
        !q ||
        lead.customerName.toLowerCase().includes(q) ||
        lead.phone.toLowerCase().includes(q) ||
        (lead.email || "").toLowerCase().includes(q) ||
        lead.referenceCode.toLowerCase().includes(q) ||
        lead.inquiryType.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });

    return NextResponse.json({ inquiries: filtered, kpis });
  } catch (err) {
    console.error("GET /api/inquiries error:", err);
    return NextResponse.json(
      { error: "Failed to load inquiries." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const contentLength = Number(req.headers.get("content-length") || 0);
    if (contentLength > 16_384) {
      return NextResponse.json({ error: "Request is too large." }, { status: 413 });
    }
    const body = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "Invalid inquiry details." }, { status: 400 });
    }

    const customerName =
      typeof body.customerName === "string" ? body.customerName.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const email =
      typeof body.email === "string" && body.email.trim()
        ? body.email.trim()
        : null;
    const inquiryType =
      typeof body.inquiryType === "string" ? body.inquiryType.trim() : "";
    const rawDate =
      typeof body.bookingDate === "string" ? body.bookingDate.trim() : "";
    const guests = Number(body.guests);
    const notes =
      typeof body.notes === "string" && body.notes.trim()
        ? body.notes.trim()
        : null;

    if (customerName.length < 2 || customerName.length > 120) {
      return NextResponse.json(
        { error: "Please enter a name between 2 and 120 characters." },
        { status: 400 }
      );
    }

    if (phone.length > 30 || (email && email.length > 254) || (notes && notes.length > 1000)) {
      return NextResponse.json(
        { error: "Phone, email, or notes exceed the allowed length." },
        { status: 400 }
      );
    }

    const phoneDigits = phone.replace(/\D/g, "");
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      return NextResponse.json(
        {
          error:
            "Please enter a valid 10-digit Indian phone / WhatsApp number (e.g., +91 98765 43210).",
        },
        { status: 400 }
      );
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!ALLOWED_INQUIRY_TYPES.has(inquiryType)) {
      return NextResponse.json(
        {
          error:
            "Inquiry type must be Table Reservation, Office / Event Catering, or Private Birthday High-Tea.",
        },
        { status: 400 }
      );
    }

    const parsedDate = new Date(rawDate);
    if (
      !rawDate ||
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate.getTime() <= Date.now()
    ) {
      return NextResponse.json(
        { error: "Please select a future booking date and time." },
        { status: 400 }
      );
    }

    if (!Number.isInteger(guests) || guests < 1 || guests > 500) {
      return NextResponse.json(
        { error: "Number of guests must be between 1 and 500." },
        { status: 400 }
      );
    }

    const inquiryData = {
      customerName,
      phone,
      email,
      inquiryType,
      bookingDate: parsedDate,
      guests,
      notes,
      status: "New",
    };
    let inquiry;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        inquiry = await prisma.inquiry.create({
          data: { ...inquiryData, referenceCode: generateReferenceCode() },
        });
        break;
      } catch (error) {
        const isReferenceCollision =
          error instanceof Prisma.PrismaClientKnownRequestError &&
          error.code === "P2002";
        if (!isReferenceCollision || attempt === 2) throw error;
      }
    }

    if (!inquiry) throw new Error("Could not allocate an inquiry reference code.");

    return NextResponse.json({ inquiry }, { status: 201 });
  } catch (err) {
    console.error("POST /api/inquiries error:", err);
    return NextResponse.json(
      { error: "Could not save your inquiry. Please try again." },
      { status: 500 }
    );
  }
}
