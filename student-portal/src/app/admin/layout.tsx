import Link from "next/link";
import { getAdminSession } from "@/lib/auth";
import LogoutButton from "./logout-button";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession();

  return (
    <div className="min-h-screen bg-neutral-50">
      {session && (
        <header className="bg-white border-b px-4 py-3 flex items-center justify-between">
          <nav className="flex gap-4 text-sm font-medium">
            <Link href="/admin/dashboard">Students</Link>
            <Link href="/admin/batches">Batches</Link>
          </nav>
          <LogoutButton />
        </header>
      )}
      {children}
    </div>
  );
}
