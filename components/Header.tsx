export default function Header() {
  return (
    <header className="border-b border-gray-100 bg-white sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center gap-3">
        <div className="flex items-center gap-2">
          <span
            className="inline-block w-2.5 h-2.5 rounded-full"
            style={{ background: "#E13336" }}
          />
          <span className="font-semibold text-lg tracking-tight" style={{ color: "#1F2937" }}>
            Clue Pulse
          </span>
        </div>
        <span
          className="text-sm hidden sm:block"
          style={{ color: "#6B7280" }}
        >
          — AEO Citation Monitor
        </span>
      </div>
    </header>
  );
}
