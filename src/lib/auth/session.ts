import { getIronSession, type SessionOptions } from "iron-session";
import { cookies } from "next/headers";
import { connection } from "next/server";

export type SessionData = {
  isLoggedIn: boolean;
  email?: string;
  name?: string;
};

function getSessionPassword(): string {
  const secret = process.env.SESSION_SECRET?.trim();
  if (!secret || secret.length < 32) {
    throw new Error(
      "SESSION_SECRET must be set and at least 32 characters long"
    );
  }
  return secret;
}

export function getSessionOptions(): SessionOptions {
  return {
    password: getSessionPassword(),
    cookieName: "pepsi_attendance_session",
    cookieOptions: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 8,
      path: "/",
    },
  };
}

export async function getSession() {
  await connection();
  return getIronSession<SessionData>(await cookies(), getSessionOptions());
}

export async function requireAdminSession() {
  const session = await getSession();
  if (!session.isLoggedIn || !session.email) {
    return null;
  }
  return session;
}
