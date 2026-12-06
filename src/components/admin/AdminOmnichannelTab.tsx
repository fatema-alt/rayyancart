"use client";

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
          <div className={`p-4 rounded-xl border space-y-3 flex flex-col justify-between ${isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-50 border-slate-200"}`}>
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                <h4 className="font-bold text-xs text-white">Abandoned Cart Recovery</h4>
              </div>
              <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                &quot;আসসালামু আলাইকুম! RayyanCart Atelier এ আপনার পছন্দের পণ্যটি কার্টে সংরক্ষিত আছে। মাত্র ৳৭০ অগ্রিম ডেলিভারি চার্জ দিয়ে কনফার্ম করবেন কি?&quot;
              </p>
            </div>
            <button
              onClick={() => {
                const phone = window.prompt("Enter customer phone to send WhatsApp message:");
                if (phone) {
                  const msg = encodeURIComponent("আসসালামু আলাইকুম! RayyanCart Atelier এ আপনার পছন্দের পণ্যটি কার্টে সংরক্ষিত আছে। মাত্র ৳৭০ অগ্রিম ডেলিভারি চার্জ দিয়ে এখনই কনফার্ম করতে পারেন।");
                  window.open(`https://wa.me/${phone.replace(/[^0-9]/g, "")}?text=${msg}`, "_blank");
                }
              }}
              className="w-full py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs transition"
            >
              Use Template ↗
            </button>
          </div>

          <div className={`p-4 rounded-xl border space-y-3 flex flex-col justify-between ${isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-50 border-slate-200"}`}>
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-indigo-400"></span>
                <h4 className="font-bold text-xs text-white">Parcel Dispatch &amp; SMS Alert</h4>
              </div>
              <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                &quot;প্রিয় গ্রাহক, আপনার RayyanCart পার্সেলটি কুরিয়ারে হ্যান্ডওভার করা হয়েছে। ট্র্যাকিং লিঙ্ক ও SMS এর মাধ্যমে ডেলিভারি আপডেট পাবেন।&quot;
              </p>
            </div>
            <button
              onClick={() => {
                const phone = window.prompt("Enter customer phone:");
                if (phone) {
                  const msg = encodeURIComponent("প্রিয় গ্রাহক, আপনার RayyanCart পার্সেলটি কুরিয়ারে হ্যান্ডওভার করা হয়েছে। ট্র্যাকিং লিঙ্ক ও SMS এর মাধ্যমে ডেলিভারি আপডেট পাবেন।");
                  window.open(`https://wa.me/${phone.replace(/[^0-9]/g, "")}?text=${msg}`, "_blank");
                }
              }}
              className="w-full py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition"
            >
              Use Template ↗
            </button>
          </div>

          <div className={`p-4 rounded-xl border space-y-3 flex flex-col justify-between ${isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-50 border-slate-200"}`}>
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                <h4 className="font-bold text-xs text-white">VIP Drop Announcement</h4>
              </div>
              <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                &quot;আসসালামু আলাইকুম, RayyanCart এর নতুন মেগা ক্যাম্পেইন ও সিগনেচার ড্রপ রিলিজ হয়েছে! সরাসরি ভিজিট করুন: https://rayyancart.com&quot;
              </p>
            </div>
            <button
              onClick={() => {
                const phone = window.prompt("Enter customer phone:");
                if (phone) {
                  const msg = encodeURIComponent("আসসালামু আলাইকুম, RayyanCart এর নতুন মেগা ক্যাম্পেইন ও সিগনেচার ড্রপ রিলিজ হয়েছে! সরাসরি ভিজিট করুন: https://rayyancart.com");
                  window.open(`https://wa.me/${phone.replace(/[^0-9]/g, "")}?text=${msg}`, "_blank");
                }
              }}
              className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition"
            >
              Use Template ↗
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
