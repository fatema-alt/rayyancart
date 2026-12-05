"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (error?.digest?.startsWith("NEXT_REDIRECT") || error?.digest?.startsWith("NEXT_NOT_FOUND")) {
      return;
    }
    console.error("RayyanCart Client Error Boundary caught:", error);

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
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16 bg-[#120220]">
      <div className="max-w-md w-full text-center space-y-6 bg-[#1A032F] p-8 rounded-3xl border border-purple-500/30 shadow-2xl">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-400/10 border border-amber-400/30 flex items-center justify-center text-amber-400">
          <AlertTriangle className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl font-black text-white">কিছু একটা অপ্রত্যাশিত সমস্যা হয়েছে</h2>
          <p className="text-xs text-purple-200/80 leading-relaxed">
            পেজটি লোড হতে সাময়িক সমস্যা হয়েছে। আপনি আবার চেষ্টা করতে পারেন অথবা সরাসরি হোমে ফিরে যেতে পারেন।
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={() => reset()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs uppercase tracking-wider transition cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>আবার চেষ্টা করুন</span>
          </button>
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-purple-900/60 border border-purple-500/40 text-purple-200 hover:text-white text-xs font-bold transition"
          >
            <Home className="w-4 h-4" />
            <span>হোমে যান</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
