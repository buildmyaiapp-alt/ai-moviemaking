"use client";

import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/student/logout", { method: "POST" });
    router.push("/login");
  }

  return (
    <button onClick={logout} className="text-sm text-neutral-400 underline hover:text-yellow-400">
      Log out
    </button>
  );
}
