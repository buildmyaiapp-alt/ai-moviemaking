import Link from "next/link";
import { getAdminSession } from "@/lib/auth";
import LogoutButton from "./logout-button";

const SKIP_LOGIN = process.env.SKIP_ADMIN_LOGIN === "true";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession();
  const showNav = session || SKIP_LOGIN;

  return (
    <div className="min-h-screen bg-black">
      {showNav && (
        <header className="bg-neutral-900 border-b border-neutral-800 px-4 py-3 flex items-center justify-between">
          <nav className="flex gap-4 text-sm font-medium">
            <Link href="/admin/dashboard" className="text-neutral-200 hover:text-yellow-400">
              Students
            </Link>
            <Link href="/admin/batches" className="text-neutral-200 hover:text-yellow-400">
              Batches
            </Link>
          </nav>
          {session ? (
            <LogoutButton />
          ) : (
            <span className="text-xs bg-yellow-400/10 text-yellow-400 border border-yellow-400/30 rounded-md px-2 py-1">
              Test mode — login bypassed
            </span>
          )}
        </header>
      )}
      {children}
    </div>
  );
}
