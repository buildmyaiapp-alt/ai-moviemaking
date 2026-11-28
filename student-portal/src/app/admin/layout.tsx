import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AdminSidebar from "./sidebar";
import AdminTopbar from "./topbar";

const SKIP_LOGIN = process.env.SKIP_ADMIN_LOGIN === "true";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession();

  if (!session && !SKIP_LOGIN) {
    return <div className="min-h-screen bg-black">{children}</div>;
  }

  const admin = session
    ? await prisma.admin.findUnique({ where: { id: session.adminId } })
    : await prisma.admin.findFirst({ orderBy: { createdAt: "asc" } });

  return (
    <div className="min-h-screen flex bg-black">
      <AdminSidebar />
      <div className="flex-1 min-w-0">
        <AdminTopbar adminName={admin?.name ?? "Admin"} bypassed={!session} />
        {children}
      </div>
    </div>
  );
}
