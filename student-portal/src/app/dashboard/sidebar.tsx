import Image from "next/image";
import Link from "next/link";
import {
  LayoutDashboard,
  PlayCircle,
  ClipboardCheck,
  Video,
  BarChart3,
  Layers,
  Headphones,
  KeyRound,
} from "lucide-react";

const NAV_ITEMS = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Sessions", href: "/dashboard#upcoming-sessions", icon: PlayCircle },
  { label: "Attendance", href: "/dashboard#attendance", icon: ClipboardCheck },
  { label: "Recorded Course", href: "/dashboard/course", icon: Layers },
  { label: "Recordings", href: "/dashboard#recordings", icon: Video },
  { label: "Progress", href: "/dashboard#progress", icon: BarChart3 },
  { label: "Credentials", href: "/dashboard#credentials", icon: KeyRound },
  { label: "Resources", href: "/dashboard#resources", icon: Layers },
  { label: "Support", href: "/dashboard#support", icon: Headphones },
];

// Students who only bought the recorded course (no live batch) get a
// stripped-down menu — there's no batch data for sessions, attendance,
// recordings, progress or credentials to show them.
const RECORDED_COURSE_ONLY_NAV_ITEMS = [
  { label: "Recorded Course", href: "/dashboard/course", icon: Layers },
  { label: "Support", href: "/dashboard/course#support", icon: Headphones },
];

export default function Sidebar({ recordedCourseOnly = false }: { recordedCourseOnly?: boolean }) {
  const items = recordedCourseOnly ? RECORDED_COURSE_ONLY_NAV_ITEMS : NAV_ITEMS;
  return (
    <aside className="hidden md:flex w-64 shrink-0 flex-col bg-neutral-950 border-r border-neutral-800 px-4 py-6">
      <div className="flex flex-col items-center text-center mb-8">
        <div className="relative w-24 h-24 rounded-full overflow-hidden ring-2 ring-yellow-400/60">
          <Image src="/logo.jpg" alt="BuildMy Ai Freedom" fill className="object-cover" />
        </div>
        <p className="mt-3 text-sm font-semibold text-neutral-100 leading-tight">
          BuildMy <span className="text-yellow-400">Ai Freedom</span>
        </p>
        <p className="text-[10px] uppercase tracking-wide text-neutral-500">
          AI Empowering Freedom
        </p>
      </div>

      <nav className="flex-1 space-y-1">
        {items.map(({ label, href, icon: Icon }, i) => (
          <Link
            key={label}
            href={href}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
              i === 0
                ? "bg-yellow-400 text-black"
                : "text-neutral-300 hover:bg-neutral-900 hover:text-yellow-400"
            }`}
          >
            <Icon size={18} />
            {label}
          </Link>
        ))}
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
