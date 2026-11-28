import { redirect } from "next/navigation";
import { getAdminSession, type SessionPayload } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// TEMP: bypasses admin/trainer login so the rest of the app can be tested.
// Set SKIP_ADMIN_LOGIN to "false" (or remove it) in .env before going live.
const SKIP_LOGIN = process.env.SKIP_ADMIN_LOGIN === "true";

export async function requireAdmin(): Promise<Extract<SessionPayload, { kind: "admin" }>> {
  const session = await getAdminSession();
  if (session) {
    // The cookie can outlive the admin it points to (e.g. the account was
    // removed, or a dev database reset). Don't trust the id blindly — a
    // stale adminId would otherwise violate foreign keys on every write.
    // (Cookies can only be cleared from a Server Action/Route Handler, not
    // here, so a stale cookie just gets ignored rather than deleted — the
    // next real login overwrites it anyway.)
    const stillExists = await prisma.admin.findUnique({ where: { id: session.adminId } });
    if (stillExists) return session;
  }

  if (SKIP_LOGIN) {
    const admin = await prisma.admin.findFirst({ orderBy: { createdAt: "asc" } });
    if (admin) return { kind: "admin", adminId: admin.id, role: admin.role };
  }

  redirect("/admin/login");
}
