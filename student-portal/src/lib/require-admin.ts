import { redirect } from "next/navigation";
import { getAdminSession, type SessionPayload } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// TEMP: bypasses admin/trainer login so the rest of the app can be tested.
// Set SKIP_ADMIN_LOGIN to "false" (or remove it) in .env before going live.
const SKIP_LOGIN = process.env.SKIP_ADMIN_LOGIN === "true";

export async function requireAdmin(): Promise<Extract<SessionPayload, { kind: "admin" }>> {
  const session = await getAdminSession();
  if (session) return session;

  if (SKIP_LOGIN) {
    const admin = await prisma.admin.findFirst({ orderBy: { createdAt: "asc" } });
    if (admin) return { kind: "admin", adminId: admin.id, role: admin.role };
  }

  redirect("/admin/login");
}
