import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifySecret } from "@/lib/crypto";
import { SESSION_COOKIE_NAME, signStaffToken } from "@/lib/auth";

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;

async function recordFailedAttempt(adminId: number, previousAttempts: number) {
  const attempts = previousAttempts + 1;
  const locked = attempts >= MAX_FAILED_ATTEMPTS;
  await prisma.adminUser.update({
    where: { id: adminId },
    data: {
      failedLoginAttempts: attempts,
      lockedUntil: locked ? new Date(Date.now() + LOCK_DURATION_MS) : null,
    },
  });
  return locked;
}

export async function POST(req: NextRequest) {
  try {
    const contentLength = Number(req.headers.get("content-length") || 0);
    if (contentLength > 4096) {
      return NextResponse.json({ error: "Request is too large." }, { status: 413 });
    }
    const body = await req.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ error: "Invalid login details." }, { status: 400 });
    }
    const pin = typeof body.pin === "string" ? body.pin.trim() : "";
    const email =
      typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password =
      typeof body.password === "string" ? body.password : "";

    let admin = null;
    let lockedOut = false;

    if (pin) {
      const admins = await prisma.adminUser.findMany();
      const now = new Date();
      const availableAdmins = admins.filter(
        (user) => !user.lockedUntil || user.lockedUntil <= now
      );
      admin = availableAdmins.find((u) => verifySecret(pin, u.pinHash)) ?? null;
      if (!admin) {
        for (const user of availableAdmins) {
          lockedOut =
            (await recordFailedAttempt(user.id, user.lockedUntil ? 0 : user.failedLoginAttempts)) ||
            lockedOut;
        }
        return NextResponse.json(
          {
            error: lockedOut
              ? "Too many failed attempts. Try again in 15 minutes."
              : "Invalid Staff PIN. Please try again.",
          },
          { status: lockedOut ? 429 : 401 }
        );
      }
    } else if (email && password) {
      const user = await prisma.adminUser.findUnique({ where: { email } });
      if (user?.lockedUntil && user.lockedUntil > new Date()) {
        return NextResponse.json(
          { error: "Too many failed attempts. Try again in 15 minutes." },
          { status: 429 }
        );
      }
      if (!user || !verifySecret(password, user.passwordHash)) {
        if (user) {
          lockedOut = await recordFailedAttempt(
            user.id,
            user.lockedUntil ? 0 : user.failedLoginAttempts
          );
        }
        return NextResponse.json(
          {
            error: lockedOut
              ? "Too many failed attempts. Try again in 15 minutes."
              : "Invalid email or password.",
          },
          { status: lockedOut ? 429 : 401 }
        );
      }
      admin = user;
    } else {
      return NextResponse.json(
        { error: "Enter a valid Staff PIN or email and password." },
        { status: 400 }
      );
    }

    await prisma.adminUser.update({
      where: { id: admin.id },
      data: { failedLoginAttempts: 0, lockedUntil: null },
    });

    const token = await signStaffToken({
      sub: String(admin.id),
      email: admin.email,
      name: admin.name,
      role: admin.role,
    });

    const response = NextResponse.json({
      user: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
      },
    });

    const secureCookie = process.env.NODE_ENV === "production";

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: secureCookie,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (err) {
    console.error("POST /api/auth/login error:", err);
    return NextResponse.json(
      { error: "Authentication failed." },
      { status: 500 }
    );
  }
}
