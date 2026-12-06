"use client";

import { Users, PhoneCall } from "lucide-react";

export default function AdminCustomersTab({
  customersList,
  isDarkMode,
}: {
  customersList: any[];
  isDarkMode: boolean;
}) {
  return (
    <div
      className={`p-5 rounded-xl border space-y-4 ${
        isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200 shadow-xs"
      }`}
    >
      <div className="pb-4 border-b border-slate-800/40 flex flex-wrap justify-between items-center gap-4">
        <div>
          <h2 className="text-lg font-black">Customer CRM &amp; Retention (LTV)</h2>
          <p className="text-xs text-slate-400">Complete customer directory, repeat order analytics, and 1-click WhatsApp follow-ups</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
            Total Registered Customers: {customersList.length}
          </span>
        </div>
      </div>

      {customersList.length === 0 ? (
        <div className="text-center py-12 space-y-2">
          <Users className="w-8 h-8 text-slate-500 mx-auto" />
          <p className="text-sm font-bold">No Customers Recorded Yet</p>
          <p className="text-xs text-slate-400">Customers who register or place orders will appear here automatically.</p>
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
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Phone &amp; Email</th>
                <th className="py-3 px-4">Address / City</th>
                <th className="py-3 px-4">Orders</th>
                <th className="py-3 px-4">Total Spent (LTV)</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {customersList.map((c, i) => {
                const isVip = c.orderCount > 1 || c.totalSpent > 3000;
                const waMsg = encodeURIComponent(`আসসালামু আলাইকুম ${c.name} ভাই/আপু, RayyanCart Atelier এর পক্ষ থেকে শুভেচ্ছা!`);

                return (
                  <tr key={i} className={`transition ${isDarkMode ? "hover:bg-[#182035]" : "hover:bg-slate-50"}`}>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white">{c.name}</span>
                        {c.isLead ? (
                          <span className="text-[9px] font-black uppercase px-2 py-0.2 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40">
                            Incomplete Cart
                          </span>
                        ) : isVip ? (
                          <span className="text-[9px] font-black uppercase px-2 py-0.2 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40">
                            VIP
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-mono text-slate-300">{c.phone}</div>
                      {c.email && <div className="text-[11px] text-slate-500 truncate">{c.email}</div>}
                    </td>
                    <td className="py-3.5 px-4 text-slate-300 max-w-xs">
                      <div className="font-semibold text-xs">{c.city}</div>
                      {c.address && <div className="text-[11px] text-slate-500 truncate">{c.address}</div>}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-200">{c.orderCount}</span>
                    </td>
                    <td className="py-3.5 px-4 font-black text-emerald-400">৳{c.totalSpent.toLocaleString()}</td>
                    <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                      <a
                        href={`https://wa.me/${c.phone.replace(/[^0-9]/g, "")}?text=${waMsg}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition shadow-sm"
                      >
                        <PhoneCall className="w-3 h-3" />
                        <span>WhatsApp</span>
                      </a>
                      <a
                        href={`tel:${c.phone}`}
                        className="inline-flex items-center px-2.5 py-1.5 rounded-lg border border-purple-500/40 bg-purple-950/60 text-purple-200 hover:text-white text-xs font-semibold transition"
                      >
                        Call
                      </a>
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
