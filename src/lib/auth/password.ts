import { compare } from "bcryptjs";

export async function verifyPassword(
  password: string,
  passwordHash: string
): Promise<boolean> {
  if (!password || !passwordHash) return false;
  return compare(password, passwordHash);
}
