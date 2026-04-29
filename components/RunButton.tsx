"use client";

import { useState } from "react";

interface RunButtonProps {
  onComplete: () => void;
}

export default function RunButton({ onComplete }: RunButtonProps) {
  const [status, setStatus] = useState<"idle" | "running" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleRun() {
    setStatus("running");
    setMessage("");
    try {
      const res = await fetch("/api/run-monitor", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setStatus("done");
        setMessage(`${data.resultsCount} queries complete`);
        onComplete();
      } else {
        setStatus("error");
        setMessage(data.error ?? "Unknown error");
      }
    } catch (err) {
      setStatus("error");
      setMessage(String(err));
    }
    setTimeout(() => setStatus("idle"), 4000);
  }

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={handleRun}
        disabled={status === "running"}
        className="px-4 py-2 rounded-lg text-sm font-medium text-white transition-opacity disabled:opacity-60"
        style={{ background: "#E13336" }}
      >
        {status === "running" ? (
          <span className="flex items-center gap-2">
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            Running 20 queries…
          </span>
        ) : (
          "Run new check"
        )}
      </button>
      {message && (
        <span
          className="text-sm"
          style={{ color: status === "error" ? "#E13336" : "#6B7280" }}
        >
          {message}
        </span>
      )}
    </div>
  );
}
