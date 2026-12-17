import { NextRequest, NextResponse } from "next/server";
import { toNextJsHandler } from "better-auth/next-js";
import { z } from "zod";
import { getBetterAuth } from "@/lib/auth";
import { DEMO_USER_COOKIE, getCurrentSession } from "@/lib/session";
import { store } from "@/server/store/repository";
import { SEED_USERS } from "@/db/seed/data";

const DemoAuthBodySchema = z.object({
  name: z.string().min(2).max(100).optional(),
  email: z.string().email(),
  password: z.string().min(6).optional(),
});

async function handleLocalDemoAuth(req: NextRequest, method: "GET" | "POST") {
  const path = req.nextUrl.pathname.replace(/^\/api\/auth\/?/, "");

  if (method === "GET" && path === "get-session") {
    const user = await getCurrentSession();
    if (!user) {
      return NextResponse.json({ session: null, user: null }, { status: 200 });
    }
    return NextResponse.json({
      session: {
        id: `demo_ses_${user.id}`,
        activeOrganizationId: user.activeOrganizationId,
        expiresAt: new Date(Date.now() + 7 * 86_400_000).toISOString(),
      },
      user,
    });
  }

  if (method === "POST" && path === "sign-out") {
    const res = NextResponse.json({ success: true });
    res.cookies.set(DEMO_USER_COOKIE, "signed_out", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
    });
    return res;
  }

  if (method === "POST" && (path === "sign-in/email" || path === "sign-up/email")) {
    const raw = await req.json().catch(() => ({}));
    const parsed = DemoAuthBodySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Email atau format kredensial tidak valid." },
        { status: 400 }
      );
    }

    const seeded = SEED_USERS.find(
      (u) => u.email.toLowerCase() === parsed.data.email.toLowerCase()
    );
    const user =
      seeded ??
      (await store.createLocalUser({
        name: parsed.data.name ?? parsed.data.email.split("@")[0] ?? "Peserta",
        email: parsed.data.email,
      }));

    const res = NextResponse.json(
      {
        token: `demo_tok_${user.id}`,
        user,
      },
      { status: path === "sign-up/email" ? 201 : 200 }
    );
    res.cookies.set(DEMO_USER_COOKIE, user.id, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  }

  return NextResponse.json(
    {
      message:
        "Auth berjalan dalam mode demo lokal. Tambahkan DATABASE_URL Neon untuk mengaktifkan Better Auth penuh.",
    },
    { status: 200 }
  );
}

export async function GET(req: NextRequest) {
  const auth = getBetterAuth();
  if (auth) {
    const handlers = toNextJsHandler(auth);
    return handlers.GET(req);
  }
  return handleLocalDemoAuth(req, "GET");
}

export async function POST(req: NextRequest) {
  const auth = getBetterAuth();
  if (auth) {
    const handlers = toNextJsHandler(auth);
    return handlers.POST(req);
  }
  return handleLocalDemoAuth(req, "POST");
}
