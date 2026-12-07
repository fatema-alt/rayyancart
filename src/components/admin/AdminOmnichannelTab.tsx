"use client";

import { useState } from "react";
import { X, Send, PhoneCall } from "lucide-react";

const TEMPLATES = [
  {
    id: "abandoned",
    dotClass: "bg-amber-400",
    btnClass: "bg-amber-500 hover:bg-amber-400 text-slate-950 font-black",
    title: "Abandoned Cart Recovery",
    message:
      "আসসালামু আলাইকুম! RayyanCart Atelier এ আপনার পছন্দের পণ্যটি কার্টে সংরক্ষিত আছে। মাত্র ৳৭০ অগ্রিম ডেলিভারি চার্জ দিয়ে এখনই কনফার্ম করতে পারেন।",
  },
  {
    id: "dispatch",
    dotClass: "bg-indigo-400",
    btnClass: "bg-indigo-600 hover:bg-indigo-500 text-white font-bold",
    title: "Parcel Dispatch & SMS Alert",
    message:
      "প্রিয় গ্রাহক, আপনার RayyanCart পার্সেলটি কুরিয়ারে হ্যান্ডওভার করা হয়েছে। ট্র্যাকিং লিঙ্ক ও SMS এর মাধ্যমে ডেলিভারি আপডেট পাবেন।",
  },
  {
    id: "vip",
    dotClass: "bg-emerald-400",
    btnClass: "bg-emerald-600 hover:bg-emerald-500 text-white font-bold",
    title: "VIP Drop Announcement",
    message:
      "আসসালামু আলাইকুম, RayyanCart এর নতুন মেগা ক্যাম্পেইন ও সিগনেচার ড্রপ রিলিজ হয়েছে! সরাসরি ভিজিট করুন: https://rayyancart.com",
  },
];

export default function AdminOmnichannelTab({
  leads,
  orders,
  customersList,
  isDarkMode,
}: {
  leads: any[];
  orders: any[];
  customersList: any[];
  isDarkMode: boolean;
}) {
  const [activeTemplate, setActiveTemplate] = useState<{ title: string; message: string } | null>(null);
  const [recipientPhone, setRecipientPhone] = useState("");
  const [customMessage, setCustomMessage] = useState("");

  const openTemplateModal = (tpl: { title: string; message: string }) => {
    setActiveTemplate(tpl);
    setCustomMessage(tpl.message);
    setRecipientPhone("");
  };

  const handleSendWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = recipientPhone.replace(/[^0-9]/g, "");
    if (!digits) return;
    const msg = encodeURIComponent(customMessage.trim());
    window.open(`https://wa.me/${digits}?text=${msg}`, "_blank", "noopener,noreferrer");
    setActiveTemplate(null);
  };

  const quickContacts = customersList.slice(0, 8);
  return (
    <div
      className={`p-5 rounded-xl border space-y-6 ${
        isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200 shadow-xs"
      }`}
    >
      <div className="pb-4 border-b border-slate-800/40">
        <h2 className="text-lg font-black">Omnichannel Sales, Marketing &amp; Follow-up Suite</h2>
        <p className="text-xs text-slate-400">
          Automate high-converting customer touchpoints across WhatsApp, SMS, Courier sync, and remarketing
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className={`p-4 rounded-xl border ${isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-50 border-slate-200"}`}>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">1. Cart Incompletes</span>
          <span className="text-xl font-black text-amber-400 mt-1 block">{leads.length} Leads</span>
          <span className="text-[11px] text-slate-500 mt-0.5 block">Auto-captured on checkout</span>
        </div>
        <div className={`p-4 rounded-xl border ${isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-50 border-slate-200"}`}>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">2. Confirmed Orders</span>
          <span className="text-xl font-black text-white mt-1 block">{orders.length} Orders</span>
          <span className="text-[11px] text-slate-500 mt-0.5 block">Anti-Fraud advance verified</span>
        </div>
        <div className={`p-4 rounded-xl border ${isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-50 border-slate-200"}`}>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">3. Courier Dispatched</span>
          <span className="text-xl font-black text-indigo-400 mt-1 block">
            {orders.filter((o) => o.orderStatus === "DISPATCHED" || o.orderStatus === "DELIVERED").length} Parcels
          </span>
          <span className="text-[11px] text-slate-500 mt-0.5 block">Steadfast &amp; Pathao Synced</span>
        </div>
        <div className={`p-4 rounded-xl border ${isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-50 border-slate-200"}`}>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">4. Total Customers CRM</span>
          <span className="text-xl font-black text-emerald-400 mt-1 block">{customersList.length} VIPs</span>
          <span className="text-[11px] text-slate-500 mt-0.5 block">Active retention base</span>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-bold text-white">Pre-Configured Instant Follow-up Templates</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {TEMPLATES.map((tpl) => (
            <div
              key={tpl.id}
              className={`p-4 rounded-xl border space-y-3 flex flex-col justify-between ${
                isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-50 border-slate-200"
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${tpl.dotClass}`}></span>
                  <h4 className="font-bold text-xs text-white">{tpl.title}</h4>
                </div>
                <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                  &quot;{tpl.message}&quot;
                </p>
              </div>
              <button
                type="button"
                onClick={() => openTemplateModal(tpl)}
                className={`w-full py-2 rounded-lg text-xs transition cursor-pointer ${tpl.btnClass}`}
              >
                Use Template ↗
              </button>
            </div>
          ))}
        </div>
      </div>

      {activeTemplate && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSendWhatsApp}
            className={`border rounded-2xl max-w-lg w-full p-5 space-y-4 shadow-2xl ${
              isDarkMode ? "bg-[#131929] border-[#1E2638] text-white" : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-800/40">
              <div className="flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-emerald-400" />
                <h3 className="font-bold text-sm">{activeTemplate.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveTemplate(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {quickContacts.length > 0 && (
              <div className="space-y-1.5">
                <span className="text-[11px] text-slate-400 font-semibold block">
                  Quick-Pick Customer or Lead
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {quickContacts.map((c, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setRecipientPhone(c.phone)}
                      className={`px-2.5 py-1 rounded-full text-[11px] border transition cursor-pointer ${
                        recipientPhone === c.phone
                          ? "bg-emerald-600 border-emerald-500 text-white font-bold"
                          : "bg-[#0C101C] border-slate-700 text-slate-300 hover:border-emerald-500/50"
                      }`}
                    >
                      {c.name} ({c.phone})
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-1.5 text-xs">
              <label className="block text-slate-300 font-semibold">Recipient Phone (WhatsApp) *</label>
              <input
                type="text"
                required
                value={recipientPhone}
                onChange={(e) => setRecipientPhone(e.target.value)}
                placeholder="e.g. 88017XXXXXXXX"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white font-mono"
              />
            </div>

            <div className="space-y-1.5 text-xs">
              <label className="block text-slate-300 font-semibold">Message</label>
              <textarea
                rows={4}
                required
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white leading-relaxed"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800/40 text-xs">
              <button
                type="button"
                onClick={() => setActiveTemplate(null)}
                className="px-4 py-2 rounded-lg border border-slate-700 text-slate-300 font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Open in WhatsApp</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
