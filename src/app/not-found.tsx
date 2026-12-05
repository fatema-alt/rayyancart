import Link from "next/link";
import { ArrowLeft, Search, Sparkles } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16 bg-[#120220]">
      <div className="max-w-xl w-full text-center space-y-8 bg-[#1A032F]/80 p-8 sm:p-12 rounded-3xl border border-purple-500/30 shadow-2xl backdrop-blur-md">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-900/60 border border-purple-500/40 text-amber-300 text-xs font-black tracking-widest uppercase">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>404 • Page or Product Not Found</span>
        </div>

        {/* Heading */}
        <div className="space-y-3">
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            কাঙ্ক্ষিত পেজ বা প্রোডাক্টটি খুঁজে পাওয়া যায়নি
          </h1>
          <p className="text-purple-200/80 text-sm leading-relaxed max-w-md mx-auto">
            লিঙ্কটি পরিবর্তিত হতে পারে অথবা প্রোডাক্টটি স্টক আউট বা সরিয়ে নেওয়া হয়েছে। অনুগ্রহ করে আমাদের ক্যাটাগরিগুলো ব্রাউজ করুন অথবা সরাসরি হোমে ফিরে যান।
          </p>
        </div>

        {/* Search bar redirect */}
        <form
          action="/"
          method="GET"
          className="relative max-w-md mx-auto flex items-center"
        >
          <input
            type="text"
            name="search"
            placeholder="প্রোডাক্ট বা কালেকশন খুঁজুন..."
            className="w-full bg-[#240046] border border-purple-500/40 rounded-xl px-4 py-3 pl-10 text-xs text-white placeholder-purple-300/50 focus:outline-none focus:border-amber-400 transition"
          />
          <Search className="w-4 h-4 text-purple-400 absolute left-3 pointer-events-none" />
          <button
            type="submit"
            className="absolute right-2 px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs transition cursor-pointer"
          >
            খুঁজুন
          </button>
        </form>

        {/* Quick Category Buttons */}
        <div className="space-y-3 pt-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-purple-400">
            জনপ্রিয় ক্যাটাগরি কালেকশন
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <Link
              href="/category/learning-toys"
              className="px-3.5 py-1.5 rounded-xl bg-purple-900/40 border border-purple-500/30 text-purple-200 hover:text-amber-300 hover:border-amber-400/50 text-xs font-semibold transition"
            >
              লার্নিং টয়েজ ও বই
            </Link>
            <Link
              href="/category/baby-clothing"
              className="px-3.5 py-1.5 rounded-xl bg-purple-900/40 border border-purple-500/30 text-purple-200 hover:text-amber-300 hover:border-amber-400/50 text-xs font-semibold transition"
            >
              শিশুদের পোশাক ও সোয়াডল
            </Link>
            <Link
              href="/category/feeding-nursing"
              className="px-3.5 py-1.5 rounded-xl bg-purple-900/40 border border-purple-500/30 text-purple-200 hover:text-amber-300 hover:border-amber-400/50 text-xs font-semibold transition"
            >
              ফিডিং ও নার্সিং
            </Link>
            <Link
              href="/category/bath-skincare"
              className="px-3.5 py-1.5 rounded-xl bg-purple-900/40 border border-purple-500/30 text-purple-200 hover:text-amber-300 hover:border-amber-400/50 text-xs font-semibold transition"
            >
              গোসল ও স্কিনকেয়ার
            </Link>
            <Link
              href="/category/sleep-bedding"
              className="px-3.5 py-1.5 rounded-xl bg-purple-900/40 border border-purple-500/30 text-purple-200 hover:text-amber-300 hover:border-amber-400/50 text-xs font-semibold transition"
            >
              নকশী কাঁথা ও বেডিং
            </Link>
          </div>
        </div>

        {/* Return to Home CTA */}
        <div className="pt-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-amber-400/20 transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>হোম পেজে ফিরে যান</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
