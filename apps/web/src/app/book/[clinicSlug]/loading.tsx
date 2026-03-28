export default function BookingLoadingPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-4xl items-center justify-center px-4">
      <div className="w-full max-w-md rounded-[28px] border border-white/70 bg-white/95 p-8 text-center shadow-soft">
        <div className="mx-auto h-12 w-12 animate-pulse rounded-full bg-accent-soft" />
        <h1 className="mt-4 text-xl font-semibold text-text">Loading booking page</h1>
        <p className="mt-2 text-sm text-muted">Preparing the next available appointment slots.</p>
      </div>
    </main>
  );
}
