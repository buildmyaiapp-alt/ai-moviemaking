"use server";

import { revalidatePath } from "next/cache";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";

// Cycles a cell: null -> PRESENT -> ABSENT -> null (called directly from a
// client component, not a <form>, since it needs to run on click without a
// page navigation).
export async function setAttendance(
  studentId: string,
  sessionId: string,
  status: "PRESENT" | "ABSENT" | null
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const session = await requireAdmin();

    if (status === null) {
      await prisma.attendance.deleteMany({ where: { studentId, sessionId } });
    } else {
      await prisma.attendance.upsert({
        where: { studentId_sessionId: { studentId, sessionId } },
        update: { status, markedById: session.adminId, markedAt: new Date() },
        create: { studentId, sessionId, status, markedById: session.adminId },
      });
    }

    revalidatePath("/admin/attendance");
    revalidatePath("/dashboard");
    return { ok: true };
  } catch (err) {
    if (isRedirectError(err)) throw err;
    // A flaky connection to the database must not look like a successful
    // save on screen — the caller rolls the cell back when ok is false.
    const message = err instanceof Error ? err.message : String(err);
    return { ok: false, error: message };
  }
}
