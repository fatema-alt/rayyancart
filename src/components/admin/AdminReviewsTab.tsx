"use client";

import { Star } from "lucide-react";

export default function AdminReviewsTab({
  reviewsList,
  isDarkMode,
  onReviewStatus,
  onDeleteReview,
}: {
  reviewsList: any[];
  isDarkMode: boolean;
  onReviewStatus: (id: string, status: "APPROVED" | "REJECTED") => void;
  onDeleteReview: (id: string) => void;
}) {
  return (
    <div
      className={`p-5 rounded-xl border space-y-4 ${
        isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200 shadow-xs"
      }`}
    >
      <div className="pb-4 border-b border-slate-800/40 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-black">Customer Reviews &amp; Ratings ({reviewsList.length})</h2>
          <p className="text-xs text-slate-400">Moderate live product reviews submitted by shoppers</p>
        </div>
      </div>

      {reviewsList.length === 0 ? (
        <div className="text-center py-12 space-y-2">
          <Star className="w-8 h-8 text-amber-400 mx-auto" />
          <p className="text-sm font-bold">No Customer Reviews Yet</p>
          <p className="text-xs text-slate-400">Submitted product reviews will appear here for moderation.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reviewsList.map((r) => (
            <div key={r.id} className="p-4 rounded-xl bg-[#0C101C] border border-[#1E2638] flex flex-wrap items-start justify-between gap-4 text-xs">
              <div className="space-y-1 max-w-2xl">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-white">{r.customerName}</span>
                  <span className="text-amber-400 font-black">{"★".repeat(r.rating || 5)}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">{r.status}</span>
                  {r.product?.name && <span className="text-indigo-400 font-semibold">• {r.product.name}</span>}
                </div>
                {r.title && <p className="font-bold text-slate-200">{r.title}</p>}
                <p className="text-slate-400">{r.comment}</p>
              </div>
              <div className="flex items-center gap-2">
                {r.status !== "APPROVED" && (
                  <button
                    onClick={() => onReviewStatus(r.id, "APPROVED")}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white font-bold"
                  >
                    Approve
                  </button>
                )}
                {r.status !== "REJECTED" && (
                  <button
                    onClick={() => onReviewStatus(r.id, "REJECTED")}
                    className="px-3 py-1.5 rounded-lg bg-amber-600 text-white font-bold"
                  >
                    Hide
                  </button>
                )}
                <button
                  onClick={() => onDeleteReview(r.id)}
                  className="px-3 py-1.5 rounded-lg bg-rose-600/20 text-rose-400 font-bold"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
