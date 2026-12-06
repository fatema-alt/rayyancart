"use client";

import { ShoppingCart, PhoneCall } from "lucide-react";

export default function AdminAbandonedLeadsTab({
  leads,
  isDarkMode,
  onUpdateLeadStatus,
}: {
  leads: any[];
  isDarkMode: boolean;
  onUpdateLeadStatus: (leadId: string, step: string) => void;
}) {
  return (
    <div
      className={`p-5 rounded-xl border space-y-6 ${
        isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200 shadow-xs"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800/40">
        <div>
          <h2 className="text-lg font-black">Incomplete &amp; Abandoned Carts (Leads Engine)</h2>
          <p className="text-xs text-slate-400">
            Real-time leads who entered their phone on checkout but did not complete order. Recover with 1-click WhatsApp follow-ups.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-amber-400 bg-amber-400/10 border border-amber-400/30 px-3 py-1 rounded-full">
            {leads.filter((l: any) => l.step === "ABANDONED" || l.step === "CHECKOUT_STARTED").length} Pending Recovery
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className={`p-4 rounded-xl border ${isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-50 border-slate-200"}`}>
          <div className="text-slate-400 text-xs font-bold uppercase tracking-wider">Total Captured Leads</div>
          <div className="text-2xl font-black mt-1 text-white">{leads.length}</div>
        </div>
        <div className={`p-4 rounded-xl border ${isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-50 border-slate-200"}`}>
          <div className="text-slate-400 text-xs font-bold uppercase tracking-wider">Recoverable Revenue</div>
          <div className="text-2xl font-black mt-1 text-amber-400">
            ৳
            {leads
              .filter((l: any) => l.step === "ABANDONED" || l.step === "CHECKOUT_STARTED")
              .reduce((sum: number, l: any) => sum + (Number(l.subtotal) || 0), 0)
              .toLocaleString()}
          </div>
        </div>
        <div className={`p-4 rounded-xl border ${isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-50 border-slate-200"}`}>
          <div className="text-slate-400 text-xs font-bold uppercase tracking-wider">Recovered / Converted</div>
          <div className="text-2xl font-black mt-1 text-emerald-400">
            {leads.filter((l: any) => l.step === "RECOVERED" || l.step === "CONVERTED").length}
          </div>
        </div>
      </div>

      {leads.length === 0 ? (
        <div className="text-center py-12 space-y-2">
          <ShoppingCart className="w-8 h-8 text-slate-500 mx-auto" />
          <p className="text-sm font-bold">No Incomplete Carts Right Now</p>
          <p className="text-xs text-slate-400">
            When customers enter their phone number on checkout, abandoned sessions appear here automatically.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr
                className={`border-b text-slate-400 uppercase font-bold text-[10px] tracking-wider ${
                  isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-50 border-slate-200"
                }`}
              >
                <th className="py-3 px-4">Customer Lead</th>
                <th className="py-3 px-4">Cart Items &amp; Value</th>
                <th className="py-3 px-4">Location / Address</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Instant Follow-up</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {leads.map((l: any) => {
                let parsedItems: any[] = [];
                try {
                  parsedItems = typeof l.cartItems === "string" ? JSON.parse(l.cartItems) : l.cartItems || [];
                } catch {}

                const isPending = l.step === "ABANDONED" || l.step === "CHECKOUT_STARTED";
                const isConverted = l.step === "CONVERTED" || l.step === "RECOVERED";
                const firstItemName = parsedItems[0]?.name || "Product";
                const waText = encodeURIComponent(
                  `আসসালামু আলাইকুম ${l.customerName || "স্যার/ম্যাম"}, RayyanCart Atelier এ আপনার পছন্দের "${firstItemName}" কার্টে সংরক্ষিত আছে। মাত্র ৳৭০ অগ্রিম দিয়ে এখনই অর্ডার কনফার্ম করবেন কি? আমরা সরাসরি পাঠিয়ে দিতে পারি!`
                );

                return (
                  <tr key={l.id} className={`transition ${isDarkMode ? "hover:bg-[#182035]" : "hover:bg-slate-50"}`}>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white">{l.customerName || "Interested Shopper"}</div>
                      <div className="text-[11px] text-slate-400 font-mono mt-0.5">{l.customerPhone}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        {new Date(l.updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} •{" "}
                        {new Date(l.updatedAt).toLocaleDateString()}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-black text-amber-300">৳{Number(l.subtotal || 0).toLocaleString()}</div>
                      <div className="text-[11px] text-slate-300 mt-1 space-y-0.5">
                        {parsedItems.slice(0, 2).map((item: any, idx: number) => (
                          <div key={idx} className="truncate max-w-xs text-slate-400">
                            • {item.name} {item.size ? `(${item.size})` : ""} × {item.quantity || 1}
                          </div>
                        ))}
                        {parsedItems.length > 2 && (
                          <div className="text-[10px] text-slate-500">+{parsedItems.length - 2} more item(s)</div>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-slate-300 max-w-xs">
                      <div className="text-xs font-semibold">{l.destination === "INSIDE_DHAKA" ? "Inside Dhaka" : "Outside Dhaka"}</div>
                      {l.address && <div className="text-[11px] text-slate-400 truncate mt-0.5">{l.address}</div>}
                    </td>

                    <td className="py-3.5 px-4">
                      {isConverted ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                          ✓ CONVERTED
                        </span>
                      ) : l.step === "CONTACTED" ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-blue-500/15 text-blue-300 border border-blue-500/30">
                          FOLLOWED UP
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-500/15 text-amber-300 border border-amber-500/30">
                          ABANDONED
                        </span>
                      )}
                    </td>

                    <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                      <a
                        href={`https://wa.me/${String(l.customerPhone).replace(/[^0-9]/g, "")}?text=${waText}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => onUpdateLeadStatus(l.id, "CONTACTED")}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-sm"
                      >
                        <PhoneCall className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>

                      <a
                        href={`tel:${l.customerPhone}`}
                        className="inline-flex items-center px-2.5 py-1.5 rounded-lg border border-purple-500/40 bg-purple-950/60 text-purple-200 hover:text-white text-xs font-semibold transition"
                      >
                        Call
                      </a>

                      {isPending && (
                        <button
                          onClick={() => onUpdateLeadStatus(l.id, "RECOVERED")}
                          className="inline-flex items-center px-2.5 py-1.5 rounded-lg border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/20 text-xs font-semibold transition"
                        >
                          Mark Recovered
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
