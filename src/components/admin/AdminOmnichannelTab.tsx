"use client";

import { useMemo, useState } from "react";
import { X, Send, PhoneCall, Search, Edit3, Plus, Check } from "lucide-react";

export interface OmnichannelTemplate {
  id: string;
  dotClass: string;
  btnClass: string;
  title: string;
  message: string;
}

const DEFAULT_TEMPLATES: OmnichannelTemplate[] = [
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

function parseTemplates(raw?: string): OmnichannelTemplate[] {
  if (!raw) return DEFAULT_TEMPLATES;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map((t: any, idx: number) => ({
        id: String(t.id || `tpl-${idx}`),
        dotClass: String(t.dotClass || "bg-indigo-400"),
        btnClass: String(t.btnClass || "bg-indigo-600 hover:bg-indigo-500 text-white font-bold"),
        title: String(t.title || "Custom Template"),
        message: String(t.message || ""),
      }));
    }
  } catch {}
  return DEFAULT_TEMPLATES;
}

export default function AdminOmnichannelTab({
  leads,
  orders,
  customersList,
  isDarkMode,
  savedTemplatesJson,
  onSaveTemplates,
}: {
  leads: any[];
  orders: any[];
  customersList: any[];
  isDarkMode: boolean;
  savedTemplatesJson?: string;
  onSaveTemplates?: (templatesJson: string) => Promise<void>;
}) {
  const [templates, setTemplates] = useState<OmnichannelTemplate[]>(() => parseTemplates(savedTemplatesJson));
  const [activeTemplate, setActiveTemplate] = useState<OmnichannelTemplate | null>(null);
  const [recipientPhone, setRecipientPhone] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [customMessage, setCustomMessage] = useState("");
  const [contactSearch, setContactSearch] = useState("");
  const [contactFilter, setContactFilter] = useState<"ALL" | "LEADS" | "CUSTOMERS">("ALL");

  const [editingTpl, setEditingTpl] = useState<OmnichannelTemplate | null>(null);
  const [tplTitleInput, setTplTitleInput] = useState("");
  const [tplMsgInput, setTplMsgInput] = useState("");
  const [savingTpl, setSavingTpl] = useState(false);

  const allContacts = useMemo(() => {
    const list: Array<{ key: string; name: string; phone: string; kind: "LEAD" | "CUSTOMER"; meta: string }> = [];
    const seen = new Set<string>();

    leads.forEach((l: any, idx: number) => {
      if (!l.customerPhone) return;
      const digits = String(l.customerPhone).replace(/[^0-9]/g, "");
      const dedupeKey = `LEAD:${digits || l.customerPhone}`;
      if (seen.has(dedupeKey)) return;
      seen.add(dedupeKey);
      list.push({
        key: `lead-${l.id || idx}`,
        name: l.customerName || "Abandoned Cart Lead",
        phone: String(l.customerPhone),
        kind: "LEAD",
        meta: `Cart ৳${Number(l.subtotal || 0).toLocaleString()}`,
      });
    });

    customersList.forEach((c: any, idx: number) => {
      if (!c.phone) return;
      const digits = String(c.phone).replace(/[^0-9]/g, "");
      const dedupeKey = `CUST:${digits || c.phone}`;
      if (seen.has(dedupeKey)) return;
      seen.add(dedupeKey);
      list.push({
        key: `cust-${c.id || idx}`,
        name: c.name || "Customer",
        phone: String(c.phone),
        kind: c.isLead ? "LEAD" : "CUSTOMER",
        meta: c.isLead ? "Lead" : `${c.orderCount || 0} orders • ৳${Number(c.totalSpent || 0).toLocaleString()}`,
      });
    });

    return list;
  }, [leads, customersList]);

  const filteredContacts = useMemo(() => {
    const q = contactSearch.trim().toLowerCase();
    return allContacts.filter((c) => {
      if (contactFilter === "LEADS" && c.kind !== "LEAD") return false;
      if (contactFilter === "CUSTOMERS" && c.kind !== "CUSTOMER") return false;
      if (!q) return true;
      return c.name.toLowerCase().includes(q) || c.phone.toLowerCase().includes(q);
    });
  }, [allContacts, contactSearch, contactFilter]);

  const openTemplateModal = (tpl: OmnichannelTemplate) => {
    setActiveTemplate(tpl);
    setCustomMessage(tpl.message);
    setRecipientPhone("");
    setRecipientName("");
    setContactSearch("");
    setContactFilter(tpl.id === "abandoned" ? "LEADS" : "ALL");
  };

  const openEditTemplateModal = (tpl?: OmnichannelTemplate) => {
    if (tpl) {
      setEditingTpl(tpl);
      setTplTitleInput(tpl.title);
      setTplMsgInput(tpl.message);
    } else {
      setEditingTpl({
        id: `custom-${Date.now()}`,
        dotClass: "bg-purple-400",
        btnClass: "bg-indigo-600 hover:bg-indigo-500 text-white font-bold",
        title: "",
        message: "",
      });
      setTplTitleInput("");
      setTplMsgInput("");
    }
  };

  const handleSaveTemplateEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTpl || !tplTitleInput.trim() || !tplMsgInput.trim()) return;
    setSavingTpl(true);
    try {
      const exists = templates.some((t) => t.id === editingTpl.id);
      const updated = exists
        ? templates.map((t) =>
            t.id === editingTpl.id ? { ...t, title: tplTitleInput.trim(), message: tplMsgInput.trim() } : t
          )
        : [
            ...templates,
            { ...editingTpl, title: tplTitleInput.trim(), message: tplMsgInput.trim() },
          ];

      setTemplates(updated);
      if (onSaveTemplates) {
        await onSaveTemplates(JSON.stringify(updated));
      }
      setEditingTpl(null);
    } finally {
      setSavingTpl(false);
    }
  };

  const handleSendWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = recipientPhone.replace(/[^0-9]/g, "");
    if (!digits) return;
    const personalized = recipientName
      ? customMessage.replace(/\{name\}/gi, recipientName)
      : customMessage;
    const msg = encodeURIComponent(personalized.trim());
    window.open(`https://wa.me/${digits}?text=${msg}`, "_blank", "noopener,noreferrer");
    setActiveTemplate(null);
  };

  return (
    <div
      className={`p-5 rounded-xl border space-y-6 ${
        isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200 shadow-xs"
      }`}
    >
      <div className="pb-4 border-b border-slate-800/40 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-black">Omnichannel Sales, Marketing &amp; Follow-up Suite</h2>
          <p className="text-xs text-slate-400">
            Pick customers or abandoned-cart leads directly and customize reusable WhatsApp follow-up templates
          </p>
        </div>
        <button
          type="button"
          onClick={() => openEditTemplateModal()}
          className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Template</span>
        </button>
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
          <span className="text-xl font-black text-emerald-400 mt-1 block">{customersList.length} Contacts</span>
          <span className="text-[11px] text-slate-500 mt-0.5 block">Active retention base</span>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-bold text-white">Pre-Configured &amp; Custom Follow-up Templates</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {templates.map((tpl) => (
            <div
              key={tpl.id}
              className={`p-4 rounded-xl border space-y-3 flex flex-col justify-between ${
                isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-50 border-slate-200"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${tpl.dotClass}`}></span>
                    <h4 className="font-bold text-xs text-white truncate">{tpl.title}</h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => openEditTemplateModal(tpl)}
                    className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800/60 cursor-pointer shrink-0"
                    title="Edit Template"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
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
                Pick Contact &amp; Send ↗
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Send Modal with Searchable Customer & Abandoned-Cart Lead Picker */}
      {activeTemplate && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSendWhatsApp}
            className={`border rounded-2xl max-w-xl w-full p-5 space-y-4 shadow-2xl max-h-[90vh] flex flex-col ${
              isDarkMode ? "bg-[#131929] border-[#1E2638] text-white" : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-800/40 shrink-0">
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

            <div className="space-y-2 shrink-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-slate-400 font-semibold">
                  Pick Customer or Abandoned-Cart Lead ({filteredContacts.length})
                </span>
                <div className="flex items-center gap-1">
                  {(["ALL", "LEADS", "CUSTOMERS"] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setContactFilter(tab)}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                        contactFilter === tab
                          ? "bg-emerald-600 text-white"
                          : "bg-[#0C101C] text-slate-400 hover:text-white"
                      }`}
                    >
                      {tab === "ALL" ? "All" : tab === "LEADS" ? "Leads" : "Customers"}
                    </button>
                  ))}
                </div>
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={contactSearch}
                  onChange={(e) => setContactSearch(e.target.value)}
                  placeholder="Search by customer name or phone..."
                  className="w-full pl-8 pr-3 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-xs text-white"
                />
              </div>

              <div className="max-h-36 overflow-y-auto space-y-1 pr-1">
                {filteredContacts.length === 0 ? (
                  <p className="text-[11px] text-slate-500 py-3 text-center">No matching contacts found.</p>
                ) : (
                  filteredContacts.slice(0, 30).map((c) => {
                    const selected = recipientPhone === c.phone;
                    return (
                      <button
                        key={c.key}
                        type="button"
                        onClick={() => {
                          setRecipientPhone(c.phone);
                          setRecipientName(c.name);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-1.5 rounded-lg border text-left text-xs transition cursor-pointer ${
                          selected
                            ? "bg-emerald-600/20 border-emerald-500 text-white"
                            : "bg-[#0C101C] border-[#1E2638] text-slate-300 hover:border-slate-600"
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase ${
                              c.kind === "LEAD"
                                ? "bg-amber-500/20 text-amber-300"
                                : "bg-indigo-500/20 text-indigo-300"
                            }`}
                          >
                            {c.kind}
                          </span>
                          <span className="font-bold truncate">{c.name}</span>
                          <span className="font-mono text-[11px] text-slate-400">{c.phone}</span>
                        </div>
                        <span className="text-[10px] text-slate-400 shrink-0 ml-2">{c.meta}</span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            <div className="space-y-1.5 text-xs shrink-0">
              <label className="block text-slate-300 font-semibold">Recipient Phone (WhatsApp) *</label>
              <input
                type="text"
                required
                value={recipientPhone}
                onChange={(e) => setRecipientPhone(e.target.value)}
                placeholder="Select above or enter 88017XXXXXXXX"
                className="w-full px-3.5 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white font-mono"
              />
            </div>

            <div className="space-y-1.5 text-xs shrink-0">
              <label className="block text-slate-300 font-semibold">Message</label>
              <textarea
                rows={3}
                required
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                className="w-full px-3.5 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white leading-relaxed"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800/40 shrink-0">
              <button
                type="button"
                onClick={() => setActiveTemplate(null)}
                className="px-4 py-2 rounded-lg border border-slate-700 text-xs font-bold text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Open WhatsApp</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit / Create Template Modal */}
      {editingTpl && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveTemplateEdit}
            className={`border rounded-2xl max-w-lg w-full p-5 space-y-4 shadow-2xl ${
              isDarkMode ? "bg-[#131929] border-[#1E2638] text-white" : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-800/40">
              <h3 className="font-bold text-sm">
                {templates.some((t) => t.id === editingTpl.id) ? "Edit Message Template" : "Create Message Template"}
              </h3>
              <button type="button" onClick={() => setEditingTpl(null)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Template Title *</label>
                <input
                  type="text"
                  required
                  value={tplTitleInput}
                  onChange={(e) => setTplTitleInput(e.target.value)}
                  placeholder="e.g. Eid Special Offer"
                  className="w-full px-3.5 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Message Body *</label>
                <textarea
                  rows={4}
                  required
                  value={tplMsgInput}
                  onChange={(e) => setTplMsgInput(e.target.value)}
                  placeholder="Type your reusable WhatsApp message..."
                  className="w-full px-3.5 py-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white leading-relaxed"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-800/40">
              <button
                type="button"
                onClick={() => setEditingTpl(null)}
                className="px-4 py-2 rounded-lg border border-slate-700 text-xs font-bold text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingTpl}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>{savingTpl ? "Saving..." : "Save Template"}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
