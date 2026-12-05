"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Auto-recover from stale deployment chunk load failures OR Server Action mismatch
    const isChunkError =
      error?.name === "ChunkLoadError" ||
      error?.message?.includes("Loading chunk") ||
      error?.message?.includes("Failed to fetch");

    const isServerActionMismatch =
      error?.message?.includes("Failed to find Server Action") ||
      error?.message?.includes("older or newer deployment") ||
      error?.message?.includes("Cannot read properties of undefined");

    if (isChunkError || isServerActionMismatch) {
      const lastReload = sessionStorage.getItem("rayyan_chunk_reload");
      const now = Date.now();
      if (!lastReload || now - parseInt(lastReload, 10) > 10000) {
        sessionStorage.setItem("rayyan_chunk_reload", now.toString());
        window.location.reload();
      }
    }
  }, [error]);

  if (error?.digest?.startsWith("NEXT_REDIRECT")) {
    throw error;
  }
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#120220] text-slate-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center space-y-6 bg-[#1A032F] p-8 rounded-3xl border border-purple-500/30 shadow-2xl">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-400/10 border border-amber-400/30 flex items-center justify-center text-amber-400">
            <AlertTriangle className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-black text-white">System Recovery</h2>
            <p className="text-xs text-purple-200/80 leading-relaxed">
              We encountered a system loading error. Please refresh or click below to restore.
            </p>
          </div>

          <button
            onClick={() => reset()}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase tracking-wider transition cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Restore & Try Again</span>
          </button>
        </div>
      </body>
    </html>
  );
}
