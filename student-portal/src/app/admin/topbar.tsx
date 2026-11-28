import { Bell } from "lucide-react";
import LogoutButton from "./logout-button";

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function AdminTopbar({
  adminName,
  bypassed,
}: {
  adminName: string;
  bypassed: boolean;
}) {
  return (
    <div className="flex items-center gap-4 px-4 py-3 md:px-6">
      {bypassed && (
        <div className="flex-1 bg-yellow-400/10 text-yellow-400 border border-yellow-400/30 text-xs rounded-md px-3 py-2">
          Test mode — admin login is bypassed.
        </div>
      )}
      <div className="ml-auto flex items-center gap-4">
        <button
          type="button"
          className="relative text-neutral-400 hover:text-yellow-400"
          aria-label="Notifications"
        >
          <Bell size={20} />
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-yellow-400" />
        </button>
        <div className="w-9 h-9 rounded-full bg-yellow-400 text-black text-sm font-semibold flex items-center justify-center">
          {initials(adminName)}
        </div>
        <LogoutButton />
      </div>
    </div>
  );
}
