import { randomUUID } from "node:crypto";
import { SignJWT } from "jose";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const VISITOR_COOKIE = "chat_visitor";
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

/**
 * Who is chatting. This demo has no sign-in, so each browser gets a random id.
 * In your app, return the signed-in user's id instead.
 */
async function currentUserId(): Promise<string> {
  const jar = await cookies();
  const saved = jar.get(VISITOR_COOKIE)?.value ?? "";
  if (UUID.test(saved)) return saved;

  const id = randomUUID();
  jar.set(VISITOR_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return id;
}

/** Signs the token that Agentblit checks with the same secret. */
export async function POST() {
  const secret = process.env.AGENTBLIT_CHAT_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: "Set AGENTBLIT_CHAT_SECRET in .env.local." },
      { status: 500 },
    );
  }

  const token = await new SignJWT()
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(await currentUserId())
    .setExpirationTime("1h")
    .sign(new TextEncoder().encode(secret));
  return NextResponse.json({ token });
}
