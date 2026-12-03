import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaffSession } from "@/lib/auth";

function csvEscape(value: string | number | null | undefined): string {
  let str = value === null || value === undefined ? "" : String(value);
  // Prevent spreadsheet formula execution when a customer-controlled field is exported.
  if (/^[\s]*[=+@\-]/.test(str)) str = `'${str}`;
  return `"${str.replace(/"/g, '""')}"`;
}

export async function GET() {
  const session = await getStaffSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const inquiries = await prisma.inquiry.findMany({
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    });

    const headers = [
      "Reference Code",
      "Status",
      "Inquiry Type",
      "Customer Name",
      "Phone",
      "Email",
      "Booking Date & Time",
      "Guests",
      "Notes",
      "Submitted At",
    ];

    const rows = inquiries.map((lead) =>
      [
        csvEscape(lead.referenceCode),
        csvEscape(lead.status),
        csvEscape(lead.inquiryType),
        csvEscape(lead.customerName),
        csvEscape(lead.phone),
        csvEscape(lead.email || ""),
        csvEscape(
          lead.bookingDate.toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short",
            timeZone: "Asia/Kolkata",
          })
        ),
        csvEscape(lead.guests),
        csvEscape(lead.notes || ""),
        csvEscape(
          lead.createdAt.toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short",
            timeZone: "Asia/Kolkata",
          })
        ),
      ].join(",")
    );

    const csv = "\uFEFF" + [headers.join(","), ...rows].join("\n");
    const today = new Date().toISOString().slice(0, 10);

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="roast-and-crumb-inquiries-${today}.csv"`,
      },
    });
  } catch (err) {
    console.error("GET /api/inquiries/export error:", err);
    return NextResponse.json(
      { error: "Failed to export inquiries." },
      { status: 500 }
    );
  }
}
