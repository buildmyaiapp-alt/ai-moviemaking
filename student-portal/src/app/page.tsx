import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-black px-4">
      <div className="text-center space-y-4">
        <h1 className="text-2xl font-semibold text-yellow-400">Build My App — Student Portal</h1>
        <div className="flex gap-4 justify-center">
          <Link
            href={process.env.SKIP_STUDENT_LOGIN === "true" ? "/dashboard" : "/login"}
            className="bg-yellow-400 text-black font-medium rounded-md px-4 py-2 text-sm hover:bg-yellow-300"
          >
            Student dashboard
          </Link>
          <Link
            href={process.env.SKIP_ADMIN_LOGIN === "true" ? "/admin/dashboard" : "/admin/login"}
            className="border border-neutral-700 text-neutral-200 rounded-md px-4 py-2 text-sm hover:bg-neutral-900"
          >
            Admin / trainer dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
