"use server";

import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { verifyPassword } from "@/lib/auth/password";
import { findAdminByEmail } from "@/lib/sheets/admins";

export type AuthActionState = {
  error?: string;
} | null;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function loginAction(
  _prev: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  // Soft delay to blunt brute force timing
  await sleep(400);

  if (!email || !password) {
    return { error: "Invalid email or password" };
  }

  try {
    const admin = await findAdminByEmail(email);
    const valid =
      !!admin && (await verifyPassword(password, admin.passwordHash));

    if (!valid) {
      return { error: "Invalid email or password" };
    }

    const session = await getSession();
    session.isLoggedIn = true;
    session.email = admin.email;
    session.name = admin.name || "Admin";
    await session.save();
  } catch {
    return { error: "Unable to sign in right now. Try again." };
  }

  redirect("/admin");
}

export async function logoutAction() {
  const session = await getSession();
  session.destroy();
  redirect("/login");
}
