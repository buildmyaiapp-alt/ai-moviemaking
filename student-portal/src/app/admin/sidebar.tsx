"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Users, GraduationCap, PlayCircle, Video, ClipboardCheck, UserCog, Layers } from "lucide-react";

const NAV_ITEMS = [
  { label: "Students", href: "/admin/dashboard", icon: Users },
  { label: "Batches", href: "/admin/batches", icon: GraduationCap },
  { label: "Sessions", href: "/admin/sessions", icon: PlayCircle },
  { label: "Recordings", href: "/admin/recordings", icon: Video },
  { label: "Recorded Course", href: "/admin/course", icon: Layers },
  { label: "Attendance", href: "/admin/attendance", icon: ClipboardCheck },
  { label: "Trainers", href: "/admin/trainers", icon: UserCog },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex w-64 shrink-0 flex-col bg-neutral-950 border-r border-neutral-800 px-4 py-6">
      <div className="flex flex-col items-center text-center mb-8">
        <div className="relative w-24 h-24 rounded-full overflow-hidden ring-2 ring-yellow-400/60">
          <Image src="/logo.jpg" alt="BuildMy Ai Freedom" fill className="object-cover" />
        </div>
        <p className="mt-3 text-sm font-semibold text-neutral-100 leading-tight">
          BuildMy <span className="text-yellow-400">Ai Freedom</span>
        </p>
        <p className="text-[10px] uppercase tracking-wide text-neutral-500">Admin Panel</p>
      </div>

      <nav className="flex-1 space-y-1">
        {NAV_ITEMS.map(({ label, href, icon: Icon }) => {
          const isActive = pathname.startsWith(href);
          return (
            <Link
              key={label}
              href={href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
                isActive
                  ? "bg-yellow-400 text-black"
                  : "text-neutral-300 hover:bg-neutral-900 hover:text-yellow-400"
              }`}
            >
              <Icon size={18} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="pt-4 mt-4 border-t border-neutral-800 text-xs text-neutral-500 space-y-1">
        <p>Learn</p>
        <p>Create</p>
        <p>Automate</p>
        <p>Earn</p>
      </div>
    </aside>
  );
}
