"use client";

import { useState } from "react";
import { Users, PhoneCall, Search, X, ShoppingBag } from "lucide-react";

type CrmFilterTab = "ALL" | "VIP" | "REPEAT" | "LEADS";

export default function AdminCustomersTab({
  customersList,
  isDarkMode,
  searchQuery = "",
  onSearchChange,
}: {
  customersList: any[];
  isDarkMode: boolean;
  searchQuery?: string;
  onSearchChange?: (val: string) => void;
}) {
  const [localSearch, setLocalSearch] = useState("");
  const [filterTab, setFilterTab] = useState<CrmFilterTab>("ALL");
  const [selectedCustomer, setSelectedCustomer] = useState<any | null>(null);

  const effectiveSearch = onSearchChange ? searchQuery : localSearch;
  const setSearch = onSearchChange || setLocalSearch;

  const isVipCustomer = (c: any) => !c.isLead && (c.orderCount > 1 || c.totalSpent > 3000);

  const vipCount = customersList.filter(isVipCustomer).length;
  const repeatCount = customersList.filter((c) => !c.isLead && c.orderCount > 1).length;
  const leadsCount = customersList.filter((c) => c.isLead).length;

  const q = effectiveSearch.trim().toLowerCase();
  const filteredCustomers = customersList.filter((c) => {
    if (filterTab === "VIP" && !isVipCustomer(c)) return false;
    if (filterTab === "REPEAT" && (c.isLead || c.orderCount <= 1)) return false;
    if (filterTab === "LEADS" && !c.isLead) return false;

    if (!q) return true;
    return (
      (c.name && c.name.toLowerCase().includes(q)) ||
      (c.phone && String(c.phone).toLowerCase().includes(q)) ||
      (c.email && c.email.toLowerCase().includes(q)) ||
      (c.city && c.city.toLowerCase().includes(q)) ||
      (c.address && c.address.toLowerCase().includes(q))
    );
  });

  return (
    <div
      className={`p-5 rounded-xl border space-y-4 ${
        isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200 shadow-xs"
      }`}
    >
      <div className="pb-4 border-b border-slate-800/40 flex flex-wrap justify-between items-center gap-4">
        <div>
          <h2 className="text-lg font-black">Customer CRM &amp; Retention (LTV)</h2>
          <p className="text-xs text-slate-400">
            Complete customer directory, repeat order analytics, and click-to-view order history
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={effectiveSearch}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, phone, city..."
              className={`h-8 pl-8 pr-7 rounded-lg border text-xs focus:outline-none ${
                isDarkMode
                  ? "bg-[#0C101C] border-[#1E2638] text-white"
                  : "bg-slate-50 border-slate-200 text-slate-900"
              }`}
            />
            {effectiveSearch && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
            Showing {filteredCustomers.length} of {customersList.length}
          </span>
        </div>
      </div>

      {/* VIP / Lead Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: "ALL", label: `All (${customersList.length})` },
          { id: "VIP", label: `VIPs (${vipCount})` },
          { id: "REPEAT", label: `Repeat Buyers (${repeatCount})` },
          { id: "LEADS", label: `Incomplete Leads (${leadsCount})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterTab(tab.id as CrmFilterTab)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              filterTab === tab.id
                ? "bg-indigo-600 text-white shadow-xs"
                : isDarkMode
                ? "bg-[#0C101C] text-slate-400 hover:text-white border border-[#1E2638]"
                : "bg-slate-100 text-slate-600 hover:text-slate-900"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filteredCustomers.length === 0 ? (
        <div className="text-center py-12 space-y-2">
          <Users className="w-8 h-8 text-slate-500 mx-auto" />
          <p className="text-sm font-bold">{customersList.length === 0 ? "No Customers Recorded Yet" : "No Matching Customers"}</p>
          <p className="text-xs text-slate-400">
            {customersList.length === 0
              ? "Customers who register or place orders will appear here automatically."
              : "Try adjusting your filter tab or search query."}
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
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Phone &amp; Email</th>
                <th className="py-3 px-4">Address / City</th>
                <th className="py-3 px-4">Orders</th>
                <th className="py-3 px-4">Total Spent (LTV)</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {filteredCustomers.map((c, i) => {
                const isVip = isVipCustomer(c);
                const waMsg = encodeURIComponent(`আসসালামু আলাইকুম ${c.name} ভাই/আপু, RayyanCart Atelier এর পক্ষ থেকে শুভেচ্ছা!`);

                return (
                  <tr
                    key={c.id || c.phone || i}
                    onClick={() => setSelectedCustomer(c)}
                    className={`transition cursor-pointer ${isDarkMode ? "hover:bg-[#182035]" : "hover:bg-slate-50"}`}
                  >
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
                    <td className="py-3.5 px-4 font-black text-emerald-400">৳{Number(c.totalSpent || 0).toLocaleString()}</td>
                    <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => setSelectedCustomer(c)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/35 text-indigo-300 font-bold text-xs transition cursor-pointer"
                      >
                        <ShoppingBag className="w-3 h-3" />
                        <span>History</span>
                      </button>
                      <a
                        href={`https://wa.me/${String(c.phone).replace(/[^0-9]/g, "")}?text=${waMsg}`}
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

      {/* Customer Order History Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div
            className={`border rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl ${
              isDarkMode ? "bg-[#131929] border-[#1E2638] text-white" : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            <div className="flex items-center justify-between p-4 border-b border-slate-800/40">
              <div>
                <h3 className="font-black text-sm">{selectedCustomer.name} — Order History</h3>
                <p className="text-[11px] text-slate-400 font-mono">
                  {selectedCustomer.phone} • {selectedCustomer.orderCount} Orders • LTV ৳
                  {Number(selectedCustomer.totalSpent || 0).toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/50 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
              {!selectedCustomer.customerOrders || selectedCustomer.customerOrders.length === 0 ? (
                <div className="py-10 text-center text-slate-400">
                  {selectedCustomer.isLead
                    ? "This contact is an incomplete-cart lead with no completed orders yet."
                    : "No order records found for this customer."}
                </div>
              ) : (
                selectedCustomer.customerOrders.map((o: any) => (
                  <div
                    key={o.id}
                    className={`p-3.5 rounded-xl border space-y-2 ${
                      isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-50 border-slate-200"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-black text-indigo-400">#{o.orderNumber}</span>
                        <span className="px-2 py-0.5 rounded-full bg-slate-800 text-[10px] font-bold text-slate-200">
                          {o.orderStatus}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-[10px] font-bold text-emerald-400">
                          {o.paymentStatus}
                        </span>
                      </div>
                      <div className="font-black text-amber-400">৳{Number(o.totalAmount || 0).toLocaleString()}</div>
                    </div>
                    <div className="text-[11px] text-slate-400 flex flex-wrap justify-between gap-2">
                      <span>{new Date(o.createdAt).toLocaleString()}</span>
                      <span>{o.address}</span>
                    </div>
                    {Array.isArray(o.items) && o.items.length > 0 && (
                      <div className="pt-2 border-t border-slate-800/40 space-y-1">
                        {o.items.map((item: any, idx: number) => (
                          <div key={item.id || idx} className="flex items-center justify-between text-[11px] text-slate-300">
                            <span>
                              {item.productName} × {item.quantity}
                              {item.size ? ` (${item.size})` : ""}
                            </span>
                            <span className="font-mono">৳{Number(item.price * item.quantity).toLocaleString()}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
