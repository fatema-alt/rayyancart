"use client";

import { useState } from "react";
import Link from "next/link";
import { PhoneCall, CheckCircle2 } from "lucide-react";
import { siteConfig } from "@/config/siteConfig";
import { useStoreConfig } from "@/context/StoreConfigContext";

export default function ContactPage() {
  const { config } = useStoreConfig();
  const brandName = config?.brand?.name || siteConfig.brand.name;
  const whatsappNum = config?.contact?.whatsapp || siteConfig.contact.whatsapp;
  const hotline = config?.contact?.hotline || siteConfig.contact.whatsappDisplay;
  const email = config?.contact?.email || siteConfig.contact.email;
  const address = config?.contact?.address || siteConfig.contact.address;
  const hours = config?.contact?.hours || siteConfig.contact.hours;

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !message) return;
    setSubmitted(true);
    const waUrl = `https://wa.me/${whatsappNum}?text=Hello%20${encodeURIComponent(brandName)},%20my%20name%20is%20${encodeURIComponent(name)}%20(${phone}).%20${encodeURIComponent(message)}`;
    window.open(waUrl, "_blank");
  };

  return (
    <div className="min-h-screen bg-[#120220] text-slate-100 py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-12">
        <div className="border-b border-purple-900/40 pb-8 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-900/60 text-amber-300 text-xs font-black border border-purple-500/40">
            <PhoneCall className="w-3.5 h-3.5 text-amber-400" />
            <span>24/7 Dedicated Support</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Contact {brandName} Support
          </h1>
          <p className="text-sm text-purple-200/90">
            Have questions about an upcoming product drop, size recommendation, or order tracking? We're here to help.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Contact Details */}
          <div className="space-y-6">
            <div className="p-6 rounded-3xl bg-[#1D0332] text-white space-y-6 border border-purple-500/30 shadow-xl">
              <h3 className="text-lg font-bold text-white">Direct Channels</h3>
              
              <div className="space-y-4 text-xs text-purple-200/80">
                <a
                  href={`https://wa.me/${whatsappNum}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3 rounded-2xl bg-[#150226] hover:bg-purple-950/80 transition border border-purple-500/30"
                >
                  <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                    WA
                  </div>
                  <div>
                    <span className="font-bold text-white block">Official WhatsApp Hotline</span>
                    <span className="text-amber-300">{hotline} (Instant Reply)</span>
                  </div>
                </a>

                <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#150226] border border-purple-500/30">
                  <div className="w-8 h-8 rounded-full bg-purple-500/20 text-purple-300 flex items-center justify-center font-bold">
                    @
                  </div>
                  <div>
                    <span className="font-bold text-white block">Support Email</span>
                    <span>{email}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#150226] border border-purple-500/30">
                  <div className="w-8 h-8 rounded-full bg-amber-500/20 text-amber-300 flex items-center justify-center font-bold">
                    HQ
                  </div>
                  <div>
                    <span className="font-bold text-white block">Fulfillment Hub & Atelier</span>
                    <span>{address}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-[#1D0332] border border-purple-500/25 text-xs text-purple-200/80 space-y-2 shadow-lg">
              <h4 className="font-bold text-white">Operating Hours</h4>
              <p>Online Storefront: 24 Hours / 7 Days a Week</p>
              <p>Dispatch & Courier Handover: {hours}</p>
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-[#1D0332] p-6 sm:p-8 rounded-3xl border border-purple-500/30 shadow-xl">
            {submitted ? (
              <div className="py-12 text-center space-y-3">
                <CheckCircle2 className="w-12 h-12 text-amber-400 mx-auto" />
                <h3 className="font-bold text-base text-white">মেসেজ পাঠানো হয়েছে!</h3>
                <p className="text-xs text-purple-300">আমাদের সাপোর্ট টিম দ্রুত হোয়াটসঅ্যাপে আপনার সাথে যোগাযোগ করবে।</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                <h3 className="font-bold text-sm text-white">Send an Inquiry</h3>

                <div>
                  <label className="block font-bold text-purple-200 mb-1">Your Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="আপনার নাম"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#120220] border border-purple-500/30 text-white placeholder-purple-300/40 focus:outline-none focus:border-amber-400 transition"
                  />
                </div>

                <div>
                  <label className="block font-bold text-purple-200 mb-1">Mobile Phone (WhatsApp) *</label>
                  <input
                    type="tel"
                    required
                    placeholder="017XXXXXXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#120220] border border-purple-500/30 text-white placeholder-purple-300/40 focus:outline-none focus:border-amber-400 transition"
                  />
                </div>

                <div>
                  <label className="block font-bold text-purple-200 mb-1">Message or Query *</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="আপনার প্রশ্ন বা মতামত লিখুন..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#120220] border border-purple-500/30 text-white placeholder-purple-300/40 focus:outline-none focus:border-amber-400 transition"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:brightness-110 text-slate-950 font-black text-xs uppercase tracking-wider transition shadow-lg shadow-amber-400/20"
                >
                  Send via WhatsApp
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="pt-6 border-t border-purple-900/40">
          <Link href="/" className="text-xs font-bold text-purple-300 hover:text-amber-400 transition">
            ← Return to Homepage
          </Link>
        </div>
      </div>
    </div>
  );
}
