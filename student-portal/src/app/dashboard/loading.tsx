export default function DashboardLoading() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-black">
      <div className="flex flex-col items-center gap-3">
        <span className="h-8 w-8 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-neutral-400">Loading...</p>
      </div>
    </main>
  );
}
