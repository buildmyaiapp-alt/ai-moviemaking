import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-neutral-50 px-4">
      <div className="text-center space-y-4">
        <h1 className="text-2xl font-semibold">Build My App — Student Portal</h1>
        <div className="flex gap-4 justify-center">
          <Link href="/login" className="bg-black text-white rounded-md px-4 py-2 text-sm">
            Student login
          </Link>
          <Link href="/admin/login" className="border rounded-md px-4 py-2 text-sm">
            Admin / trainer login
          </Link>
        </div>
      </div>
    </main>
  );
}
