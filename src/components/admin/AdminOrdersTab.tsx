"use client";

import { useState, useMemo } from "react";
import {
  Search,
  Eye,
  Printer,
  Download,
  Truck,
  X,
  Package,
  PhoneCall,
  CheckCircle,
  AlertTriangle,
  Save,
  CreditCard,
  Copy,
} from "lucide-react";

const ORDER_STATUSES = [
  "ALL",
  "PENDING_PAYMENT",
  "CONFIRMED",
  "PROCESSING",
  "DISPATCHED",
  "IN_TRANSIT",
  "DELIVERED",
  "CANCELLED",
  "RETURNED",
] as const;

const EDITABLE_ORDER_STATUSES = [
  "PENDING_PAYMENT",
  "CONFIRMED",
  "PROCESSING",
  "DISPATCHED",
  "IN_TRANSIT",
  "DELIVERED",
  "CANCELLED",
  "RETURNED",
] as const;

const PAYMENT_STATUSES = ["PENDING", "ADVANCE_PAID", "FULLY_PAID", "FAILED", "REFUNDED"] as const;
const COURIER_OPTIONS = ["STEADFAST", "PATHAO", "REDX", "PAPERFLY", "OTHER"] as const;

function escapeHtml(val: unknown): string {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeCsvCell(val: unknown): string {
  const s = String(val ?? "").replace(/\r?\n/g, " ");
  if (/[",]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function formatStatusBadge(status: string) {
  switch (status) {
    case "DELIVERED":
      return "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";
    case "DISPATCHED":
    case "IN_TRANSIT":
      return "bg-sky-500/15 text-sky-300 border-sky-500/30";
    case "CONFIRMED":
    case "PROCESSING":
      return "bg-indigo-500/15 text-indigo-300 border-indigo-500/30";
    case "CANCELLED":
    case "RETURNED":
      return "bg-rose-500/15 text-rose-300 border-rose-500/30";
    default:
      return "bg-amber-500/15 text-amber-300 border-amber-500/30";
  }
}

export default function AdminOrdersTab({
  orders,
  isDarkMode,
  searchQuery,
  setSearchQuery,
  storeName,
  storePhone,
  storeAddress,
  onDispatch,
  onUpdateOrder,
  onToast,
}: {
  orders: any[];
  isDarkMode: boolean;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  storeName: string;
  storePhone: string;
  storeAddress: string;
  onDispatch: (orderId: string, courierName: "STEADFAST" | "PATHAO") => Promise<void>;
  onUpdateOrder: (
    orderId: string,
    payload: {
      orderStatus?: string;
      paymentStatus?: string;
      courierName?: string;
      courierTrackingCode?: string;
      notes?: string;
    }
  ) => Promise<any | null>;
  onToast: (type: "ok" | "err", text: string) => void;
}) {
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [dateFilter, setDateFilter] = useState<"all" | "today" | "7d" | "30d" | "custom">("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [dispatchingId, setDispatchingId] = useState<string | null>(null);

  // Order Details Drawer/Modal state
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [editStatus, setEditStatus] = useState("CONFIRMED");
  const [editPaymentStatus, setEditPaymentStatus] = useState("PENDING");
  const [editCourierName, setEditCourierName] = useState("STEADFAST");
  const [editTrackingCode, setEditTrackingCode] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [savingOrder, setSavingOrder] = useState(false);

  const selectedOrder = useMemo(
    () => orders.find((o) => o.id === selectedOrderId) || null,
    [orders, selectedOrderId]
  );

  const openOrderDetails = (order: any) => {
    setSelectedOrderId(order.id);
    setEditStatus(order.orderStatus || "CONFIRMED");
    setEditPaymentStatus(order.paymentStatus || "PENDING");
    setEditCourierName(order.courierName || "STEADFAST");
    setEditTrackingCode(order.courierTrackingCode || "");
    setEditNotes(order.notes || "");
  };

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { ALL: orders.length };
    for (const s of ORDER_STATUSES) {
      if (s !== "ALL") counts[s] = 0;
    }
    for (const o of orders) {
      const st = o.orderStatus || "PENDING_PAYMENT";
      counts[st] = (counts[st] || 0) + 1;
    }
    return counts;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const now = new Date();
    let minMs = 0;
    let maxMs = Infinity;

    if (dateFilter === "today") {
      minMs = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    } else if (dateFilter === "7d") {
      minMs = now.getTime() - 7 * 24 * 60 * 60 * 1000;
    } else if (dateFilter === "30d") {
      minMs = now.getTime() - 30 * 24 * 60 * 60 * 1000;
    } else if (dateFilter === "custom") {
      if (dateFrom) minMs = new Date(`${dateFrom}T00:00:00`).getTime();
      if (dateTo) maxMs = new Date(`${dateTo}T23:59:59.999`).getTime();
    }

    return orders.filter((o) => {
      if (statusFilter !== "ALL" && o.orderStatus !== statusFilter) return false;
      const createdMs = o.createdAt ? new Date(o.createdAt).getTime() : 0;
      if (createdMs < minMs || createdMs > maxMs) return false;
      if (!q) return true;
      return (
        (o.orderNumber && o.orderNumber.toLowerCase().includes(q)) ||
        (o.customerName && o.customerName.toLowerCase().includes(q)) ||
        (o.customerPhone && String(o.customerPhone).toLowerCase().includes(q)) ||
        (o.courierTrackingCode && String(o.courierTrackingCode).toLowerCase().includes(q))
      );
    });
  }, [orders, statusFilter, dateFilter, dateFrom, dateTo, searchQuery]);

  const handleSaveOrderDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder || savingOrder) return;
    setSavingOrder(true);
    try {
      const updated = await onUpdateOrder(selectedOrder.id, {
        orderStatus: editStatus,
        paymentStatus: editPaymentStatus,
        courierName: editCourierName,
        courierTrackingCode: editTrackingCode.trim(),
        notes: editNotes.trim(),
      });
      if (updated) {
        setEditTrackingCode(updated.courierTrackingCode || "");
        setEditStatus(updated.orderStatus || editStatus);
        setEditPaymentStatus(updated.paymentStatus || editPaymentStatus);
        setEditCourierName(updated.courierName || editCourierName);
      }
    } finally {
      setSavingOrder(false);
    }
  };

  const handleExportCsv = () => {
    if (filteredOrders.length === 0) {
      onToast("err", "No orders match current filters to export.");
      return;
    }
    const headers = [
      "Order Number",
      "Created At",
      "Customer Name",
      "Phone",
      "Email",
      "Destination",
      "Address",
      "Items",
      "Subtotal",
      "Discount",
      "Coupon",
      "Delivery Charge",
      "Total Amount",
      "Advance Paid",
      "Due COD",
      "Payment Mode",
      "Payment Status",
      "Order Status",
      "Courier",
      "Tracking Code",
      "Notes",
    ];
    const rows = filteredOrders.map((o) => {
      const itemsText = Array.isArray(o.items)
        ? o.items
            .map(
              (it: any) =>
                `${it.productName} x${it.quantity}${it.size ? ` (${it.size})` : ""}${it.color ? ` [${it.color}]` : ""}`
            )
            .join(" | ")
        : "";
      const due = Math.max(0, Number(o.dueAmount ?? Number(o.totalAmount || 0) - Number(o.advanceAmount || 0)));
      return [
        o.orderNumber,
        o.createdAt ? new Date(o.createdAt).toISOString() : "",
        o.customerName,
        o.customerPhone,
        o.customerEmail || "",
        o.destination,
        o.address,
        itemsText,
        o.subtotal ?? "",
        o.discountAmount ?? 0,
        o.couponCode || "",
        o.deliveryCharge ?? 0,
        o.totalAmount ?? 0,
        o.advanceAmount ?? 0,
        due,
        o.paymentMode || "",
        o.paymentStatus || "",
        o.orderStatus || "",
        o.courierName || "",
        o.courierTrackingCode || "",
        o.notes || "",
      ]
        .map(escapeCsvCell)
        .join(",");
    });

    const csv = `\uFEFF${headers.join(",")}\n${rows.join("\n")}`;
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `rayyancart-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onToast("ok", `Exported ${filteredOrders.length} order(s) to CSV.`);
  };

  const handlePrintInvoice = (order: any) => {
    const win = window.open("", "_blank", "width=840,height=920");
    if (!win) {
      onToast("err", "Popup blocked — please allow popups to print the invoice.");
      return;
    }
    const items: any[] = Array.isArray(order.items) ? order.items : [];
    const dueCod = Math.max(
      0,
      Number(order.dueAmount ?? Number(order.totalAmount || 0) - Number(order.advanceAmount || 0))
    );
    const rowsHtml = items
      .map(
        (it) => `
        <tr>
          <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;">
            <strong>${escapeHtml(it.productName)}</strong>
            ${it.size ? `<span style="color:#475569;font-size:12px;"> • Size: ${escapeHtml(it.size)}</span>` : ""}
            ${it.color ? `<span style="color:#475569;font-size:12px;"> • Color: ${escapeHtml(it.color)}</span>` : ""}
            ${it.sku ? `<div style="color:#64748b;font-size:11px;">SKU: ${escapeHtml(it.sku)}</div>` : ""}
          </td>
          <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;text-align:center;">${Number(it.quantity || 1)}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;text-align:right;">৳${Number(it.price || 0).toLocaleString()}</td>
          <td style="padding:10px 8px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:700;">৳${(
            Number(it.price || 0) * Number(it.quantity || 1)
          ).toLocaleString()}</td>
        </tr>`
      )
      .join("");

    const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Invoice ${escapeHtml(order.orderNumber)} | ${escapeHtml(storeName)}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; margin: 0; padding: 28px; background: #fff; }
    .box { max-width: 760px; margin: 0 auto; border: 1px solid #cbd5e1; border-radius: 12px; padding: 28px; }
    .top { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #240046; padding-bottom: 16px; margin-bottom: 20px; }
    .brand { font-size: 22px; font-weight: 900; color: #240046; }
    .meta { text-align: right; font-size: 12px; color: #334155; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; margin-bottom: 20px; font-size: 13px; }
    .card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px 14px; }
    .card h4 { margin: 0 0 6px; font-size: 11px; text-transform: uppercase; letter-spacing: .06em; color: #64748b; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 18px; }
    th { background: #240046; color: #fff; text-align: left; padding: 9px 8px; font-size: 11px; text-transform: uppercase; letter-spacing: .05em; }
    .totals { width: 290px; margin-left: auto; font-size: 13px; }
    .totals div { display: flex; justify-content: space-between; padding: 4px 0; }
    .cod { margin-top: 8px; padding: 8px 10px; background: #fef3c7; border: 1px solid #f59e0b; border-radius: 6px; font-weight: 800; color: #92400e; }
    @media print { body { padding: 0; } .box { border: none; } .no-print { display: none; } }
  </style>
</head>
<body>
  <div class="box">
    <div class="top">
      <div>
        <div class="brand">${escapeHtml(storeName)}</div>
        <div style="font-size:12px;color:#475569;margin-top:4px;">${escapeHtml(storeAddress)}</div>
        <div style="font-size:12px;color:#475569;">Hotline / WhatsApp: ${escapeHtml(storePhone)}</div>
      </div>
      <div class="meta">
        <div style="font-size:16px;font-weight:800;color:#240046;">INVOICE / PACKING SLIP</div>
        <div>Order #: <strong>${escapeHtml(order.orderNumber)}</strong></div>
        <div>Date: ${order.createdAt ? escapeHtml(new Date(order.createdAt).toLocaleString()) : ""}</div>
        <div>Status: <strong>${escapeHtml(order.orderStatus)}</strong></div>
      </div>
    </div>

    <div class="grid">
      <div class="card">
        <h4>Deliver To</h4>
        <div><strong>${escapeHtml(order.customerName)}</strong></div>
        <div>Phone: ${escapeHtml(order.customerPhone)}</div>
        <div>Destination: ${escapeHtml(order.destination)}</div>
        <div style="margin-top:4px;color:#334155;">${escapeHtml(order.address)}</div>
        ${order.notes ? `<div style="margin-top:6px;font-size:12px;color:#475569;">Note: ${escapeHtml(order.notes)}</div>` : ""}
      </div>
      <div class="card">
        <h4>Courier &amp; Payment</h4>
        <div>Courier: <strong>${escapeHtml(order.courierName || "STEADFAST")}</strong></div>
        <div>Tracking: <strong>${escapeHtml(order.courierTrackingCode || "Pending Assignment")}</strong></div>
        <div>Payment Mode: ${escapeHtml(order.paymentMode)}</div>
        <div>Payment Status: <strong>${escapeHtml(order.paymentStatus)}</strong></div>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th>Item</th>
          <th style="text-align:center;">Qty</th>
          <th style="text-align:right;">Price</th>
          <th style="text-align:right;">Line Total</th>
        </tr>
      </thead>
      <tbody>${rowsHtml || `<tr><td colspan="4" style="padding:12px;text-align:center;color:#64748b;">No line items recorded</td></tr>`}</tbody>
    </table>

    <div class="totals">
      <div><span>Subtotal</span><span>৳${Number(order.subtotal || order.totalAmount || 0).toLocaleString()}</span></div>
      ${Number(order.discountAmount || 0) > 0 ? `<div><span>Discount${order.couponCode ? ` (${escapeHtml(order.couponCode)})` : ""}</span><span>-৳${Number(order.discountAmount).toLocaleString()}</span></div>` : ""}
      <div><span>Delivery Charge</span><span>৳${Number(order.deliveryCharge || 0).toLocaleString()}</span></div>
      <div style="border-top:1px solid #cbd5e1;margin-top:4px;padding-top:6px;font-weight:700;"><span>Order Total</span><span>৳${Number(order.totalAmount || 0).toLocaleString()}</span></div>
      <div><span>Advance Paid</span><span>৳${Number(order.advanceAmount || 0).toLocaleString()}</span></div>
      <div class="cod"><span>Due on Delivery (COD)</span><span>৳${dueCod.toLocaleString()}</span></div>
    </div>

    <div class="no-print" style="margin-top:24px;text-align:right;">
      <button onclick="window.print()" style="padding:10px 18px;background:#240046;color:#fff;border:none;border-radius:8px;font-weight:700;cursor:pointer;">Print / Save PDF</button>
    </div>
  </div>
</body>
</html>`;
    win.document.open();
    win.document.write(html);
    win.document.close();
  };

  return (
    <div
      className={`p-5 rounded-xl border space-y-4 ${
        isDarkMode ? "bg-[#131929] border-[#1E2638]" : "bg-white border-slate-200 shadow-xs"
      }`}
    >
      {/* Header + Export + Search */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-800/40">
        <div>
          <h2 className="text-lg font-black">All Orders &amp; Courier Dispatch</h2>
          <p className="text-xs text-slate-400">
            Inspect items, update fulfillment status, edit tracking, print invoices, and book Steadfast or Pathao
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <input
              type="text"
              placeholder="Order #, customer, phone, tracking..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-64 sm:w-72 pl-9 pr-8 py-2 rounded-lg text-xs border focus:outline-none ${
                isDarkMode
                  ? "bg-[#0C101C] border-[#1E2638] text-white focus:border-indigo-500"
                  : "bg-slate-100 border-slate-200 text-slate-900 focus:border-indigo-600"
              }`}
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="h-9 px-3.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs inline-flex items-center gap-1.5 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV ({filteredOrders.length})</span>
          </button>
        </div>
      </div>

      {/* Status Filter Tabs + Date Filter */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {ORDER_STATUSES.map((st) => {
            const active = statusFilter === st;
            const count = statusCounts[st] || 0;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition inline-flex items-center gap-1.5 cursor-pointer ${
                  active
                    ? "bg-indigo-600 text-white shadow-xs"
                    : isDarkMode
                    ? "bg-[#0C101C] border border-[#1E2638] text-slate-400 hover:text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <span>{st === "ALL" ? "All" : st.replace(/_/g, " ")}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    active ? "bg-indigo-800 text-indigo-100" : "bg-slate-800 text-slate-300"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value as any)}
            className={`h-8 px-2.5 rounded-lg border text-xs font-semibold ${
              isDarkMode ? "bg-[#0C101C] border-[#1E2638] text-white" : "bg-slate-50 border-slate-200 text-slate-900"
            }`}
          >
            <option value="all">All Dates</option>
            <option value="today">Today</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="custom">Custom Range</option>
          </select>

          {dateFilter === "custom" && (
            <div className="flex items-center gap-1.5">
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="h-8 px-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white text-xs"
              />
              <span className="text-slate-400">to</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="h-8 px-2 rounded-lg bg-[#0C101C] border border-[#1E2638] text-white text-xs"
              />
            </div>
          )}
        </div>
      </div>

      {/* Orders Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr
              className={`border-b text-slate-400 uppercase font-bold text-[10px] tracking-wider ${
                isDarkMode ? "bg-[#0C101C] border-[#1E2638]" : "bg-slate-50 border-slate-200"
              }`}
            >
              <th className="py-3 px-4">Order ID &amp; Items</th>
              <th className="py-3 px-4">Customer Details</th>
              <th className="py-3 px-4">Status &amp; Courier</th>
              <th className="py-3 px-4">Payment</th>
              <th className="py-3 px-4">Due COD</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/40">
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-10 text-center text-slate-400 text-xs">
                  No orders found matching the selected filters.
                </td>
              </tr>
            ) : (
              filteredOrders.map((o) => {
                const itemsCount = Array.isArray(o.items)
                  ? o.items.reduce((sum: number, it: any) => sum + (Number(it.quantity) || 1), 0)
                  : 0;
                const due = Math.max(
                  0,
                  Number(o.dueAmount ?? Number(o.totalAmount || 0) - Number(o.advanceAmount || 0))
                );
                const canBookCourier = !["DISPATCHED", "IN_TRANSIT", "DELIVERED", "CANCELLED", "RETURNED"].includes(
                  o.orderStatus
                );
                return (
                  <tr key={o.id} className={`transition ${isDarkMode ? "hover:bg-[#182035]" : "hover:bg-slate-50"}`}>
                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => openOrderDetails(o)}
                        className="font-mono font-bold text-indigo-400 hover:underline cursor-pointer text-left"
                      >
                        {o.orderNumber}
                      </button>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        {itemsCount} item(s) •{" "}
                        {o.createdAt ? new Date(o.createdAt).toLocaleDateString() : ""}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold">{o.customerName}</div>
                      <div className="text-[11px] text-slate-400 font-mono">{o.customerPhone}</div>
                      <div className="text-[10px] text-slate-500 truncate max-w-xs">{o.address}</div>
                    </td>

                    <td className="py-3.5 px-4 space-y-1">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border ${formatStatusBadge(
                          o.orderStatus
                        )}`}
                      >
                        {o.orderStatus}
                      </span>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {o.courierName || "STEADFAST"}
                        {o.courierTrackingCode ? ` • ${o.courierTrackingCode}` : ""}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold">৳{Number(o.totalAmount || 0).toLocaleString()}</div>
                      <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        ৳{Number(o.advanceAmount || 0).toLocaleString()} Adv • {o.paymentStatus}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 font-bold text-slate-200">
                      ৳{due.toLocaleString()}
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openOrderDetails(o)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                          title="Inspect items, edit status & tracking"
                        >
                          <Eye className="w-3.5 h-3.5 text-amber-300" />
                          <span>Details</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handlePrintInvoice(o)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
                          title="Print Invoice / Packing Slip"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>

                        {canBookCourier && (
                          <>
                            <button
                              type="button"
                              disabled={dispatchingId === o.id}
                              onClick={async () => {
                                setDispatchingId(o.id);
                                try {
                                  await onDispatch(o.id, "STEADFAST");
                                } finally {
                                  setDispatchingId(null);
                                }
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold transition cursor-pointer disabled:opacity-50"
                            >
                              Steadfast
                            </button>
                            <button
                              type="button"
                              disabled={dispatchingId === o.id}
                              onClick={async () => {
                                setDispatchingId(o.id);
                                try {
                                  await onDispatch(o.id, "PATHAO");
                                } finally {
                                  setDispatchingId(null);
                                }
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold transition cursor-pointer disabled:opacity-50"
                            >
                              Pathao
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* ==================== ORDER DETAILS DRAWER / MODAL ==================== */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div
            className={`border rounded-2xl max-w-3xl w-full my-auto shadow-2xl flex flex-col max-h-[92vh] ${
              isDarkMode ? "bg-[#131929] border-[#1E2638] text-white" : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-800/60 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-black text-base text-amber-300">
                    {selectedOrder.orderNumber}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${formatStatusBadge(
                      selectedOrder.orderStatus
                    )}`}
                  >
                    {selectedOrder.orderStatus}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Placed{" "}
                  {selectedOrder.createdAt ? new Date(selectedOrder.createdAt).toLocaleString() : ""}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handlePrintInvoice(selectedOrder)}
                  className="h-8 px-3 rounded-lg bg-white/5 hover:bg-white/10 border border-slate-700 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-amber-300" />
                  <span>Print Invoice</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedOrderId(null)}
                  className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Body */}
            <form onSubmit={handleSaveOrderDetails} className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
              {/* Customer & Delivery Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#0C101C] border border-[#1E2638] space-y-2">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Customer &amp; Shipping Address
                  </h4>
                  <p className="font-bold text-sm text-white">{selectedOrder.customerName}</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-indigo-300">{selectedOrder.customerPhone}</span>
                    <a
                      href={`tel:${selectedOrder.customerPhone}`}
                      className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[10px] font-bold"
                    >
                      Call
                    </a>
                    <a
                      href={`https://wa.me/${String(selectedOrder.customerPhone).replace(/[^0-9]/g, "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold inline-flex items-center gap-1"
                    >
                      <PhoneCall className="w-2.5 h-2.5" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                  {selectedOrder.customerEmail && (
                    <p className="text-[11px] text-slate-400">{selectedOrder.customerEmail}</p>
                  )}
                  <div className="pt-1 text-slate-300 leading-relaxed">
                    <span className="inline-block px-2 py-0.5 rounded bg-purple-950 text-purple-200 border border-purple-500/30 text-[10px] font-bold mr-1.5">
                      {selectedOrder.destination}
                    </span>
                    {selectedOrder.address}
                  </div>
                </div>

                {/* Payment Breakdown */}
                <div className="p-4 rounded-xl bg-[#0C101C] border border-[#1E2638] space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Payment Breakdown</span>
                    </h4>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-amber-300 font-bold">
                      {selectedOrder.paymentMode}
                    </span>
                  </div>
                  <div className="space-y-1 text-[11px]">
                    <div className="flex justify-between text-slate-400">
                      <span>Subtotal</span>
                      <span>৳{Number(selectedOrder.subtotal || 0).toLocaleString()}</span>
                    </div>
                    {Number(selectedOrder.discountAmount || 0) > 0 && (
                      <div className="flex justify-between text-emerald-400">
                        <span>Discount {selectedOrder.couponCode ? `(${selectedOrder.couponCode})` : ""}</span>
                        <span>-৳{Number(selectedOrder.discountAmount).toLocaleString()}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-slate-400">
                      <span>Delivery Charge</span>
                      <span>৳{Number(selectedOrder.deliveryCharge || 0).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between font-bold text-white pt-1 border-t border-slate-800">
                      <span>Order Total</span>
                      <span>৳{Number(selectedOrder.totalAmount || 0).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-emerald-400 font-bold">
                      <span>Advance Paid</span>
                      <span>৳{Number(selectedOrder.advanceAmount || 0).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-amber-300 font-black">
                      <span>Due on Delivery (COD)</span>
                      <span>
                        ৳
                        {Math.max(
                          0,
                          Number(
                            selectedOrder.dueAmount ??
                              Number(selectedOrder.totalAmount || 0) - Number(selectedOrder.advanceAmount || 0)
                          )
                        ).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Ordered Items */}
              <div className="p-4 rounded-xl bg-[#0C101C] border border-[#1E2638] space-y-3">
                <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Ordered Items ({Array.isArray(selectedOrder.items) ? selectedOrder.items.length : 0})</span>
                </h4>

                {!Array.isArray(selectedOrder.items) || selectedOrder.items.length === 0 ? (
                  <p className="text-slate-400 text-xs">No line items attached to this order.</p>
                ) : (
                  <div className="divide-y divide-slate-800/70">
                    {selectedOrder.items.map((it: any) => (
                      <div key={it.id} className="py-2.5 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          {it.productImage && (
                            <img
                              src={it.productImage}
                              alt={it.productName}
                              className="w-11 h-11 rounded-lg object-cover bg-slate-900 border border-slate-800 shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="font-bold text-white truncate">{it.productName}</p>
                            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                              {it.size && (
                                <span className="px-1.5 py-0.2 rounded bg-slate-800 text-slate-200">
                                  Size: {it.size}
                                </span>
                              )}
                              {it.color && (
                                <span className="px-1.5 py-0.2 rounded bg-slate-800 text-slate-200">
                                  Color: {it.color}
                                </span>
                              )}
                              {it.sku && <span className="font-mono">SKU: {it.sku}</span>}
                            </div>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="font-bold text-amber-300">
                            ৳{(Number(it.price || 0) * Number(it.quantity || 1)).toLocaleString()}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {it.quantity} × ৳{Number(it.price || 0).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Payment Transactions if any */}
              {Array.isArray(selectedOrder.transactions) && selectedOrder.transactions.length > 0 && (
                <div className="p-4 rounded-xl bg-[#0C101C] border border-[#1E2638] space-y-2">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Payment Gateway Transactions
                  </h4>
                  <div className="space-y-1.5">
                    {selectedOrder.transactions.map((tx: any) => (
                      <div
                        key={tx.id}
                        className="flex flex-wrap items-center justify-between gap-2 text-[11px] px-3 py-2 rounded-lg bg-slate-900/70 border border-slate-800"
                      >
                        <span className="font-bold text-indigo-300">{tx.gateway}</span>
                        <span className="font-mono text-slate-300">{tx.gatewayTxId || tx.id}</span>
                        <span>
                          {tx.currency} {Number(tx.amount || 0).toLocaleString()}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-bold">
                          {tx.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Status, Courier & Tracking Editor */}
              <div className="p-4 rounded-xl bg-[#0C101C] border border-purple-500/30 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-[11px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5" />
                    <span>Order Status &amp; Courier Dispatch Controls</span>
                  </h4>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={dispatchingId === selectedOrder.id}
                      onClick={async () => {
                        setDispatchingId(selectedOrder.id);
                        try {
                          await onDispatch(selectedOrder.id, "STEADFAST");
                        } finally {
                          setDispatchingId(null);
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[11px] cursor-pointer disabled:opacity-50"
                    >
                      1-Click Book Steadfast
                    </button>
                    <button
                      type="button"
                      disabled={dispatchingId === selectedOrder.id}
                      onClick={async () => {
                        setDispatchingId(selectedOrder.id);
                        try {
                          await onDispatch(selectedOrder.id, "PATHAO");
                        } finally {
                          setDispatchingId(null);
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-[11px] cursor-pointer disabled:opacity-50"
                    >
                      1-Click Book Pathao
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block space-y-1">
                    <span className="text-slate-400 font-semibold">Order Status</span>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value)}
                      className="w-full h-9 px-3 rounded-lg bg-[#131929] border border-slate-700 text-white font-semibold"
                    >
                      {EDITABLE_ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block space-y-1">
                    <span className="text-slate-400 font-semibold">Payment Status</span>
                    <select
                      value={editPaymentStatus}
                      onChange={(e) => setEditPaymentStatus(e.target.value)}
                      className="w-full h-9 px-3 rounded-lg bg-[#131929] border border-slate-700 text-white font-semibold"
                    >
                      {PAYMENT_STATUSES.map((ps) => (
                        <option key={ps} value={ps}>
                          {ps}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block space-y-1">
                    <span className="text-slate-400 font-semibold">Courier Partner</span>
                    <select
                      value={editCourierName}
                      onChange={(e) => setEditCourierName(e.target.value)}
                      className="w-full h-9 px-3 rounded-lg bg-[#131929] border border-slate-700 text-white font-semibold"
                    >
                      {COURIER_OPTIONS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block space-y-1">
                    <span className="text-slate-400 font-semibold">Manual Courier Tracking Code</span>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={editTrackingCode}
                        onChange={(e) => setEditTrackingCode(e.target.value)}
                        placeholder="e.g. SF-10294857 or Pathao Consignment ID"
                        className="flex-1 h-9 px-3 rounded-lg bg-[#131929] border border-slate-700 text-white font-mono"
                      />
                      {editTrackingCode && (
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(editTrackingCode);
                            onToast("ok", "Tracking code copied.");
                          }}
                          className="h-9 px-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 cursor-pointer"
                          title="Copy tracking"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </label>
                </div>

                {["CANCELLED", "RETURNED"].includes(editStatus) &&
                  !["CANCELLED", "RETURNED"].includes(selectedOrder.orderStatus) && (
                    <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 flex items-center gap-2 text-[11px] font-semibold">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>
                        Changing status to {editStatus} will automatically restore ordered item quantities back to product &amp; variant stock.
                      </span>
                    </div>
                  )}

                <label className="block space-y-1">
                  <span className="text-slate-400 font-semibold">Customer / Internal Notes</span>
                  <textarea
                    rows={2}
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    placeholder="Delivery instructions or internal dispatch notes..."
                    className="w-full px-3 py-2 rounded-lg bg-[#131929] border border-slate-700 text-white"
                  />
                </label>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                  <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                    {selectedOrder.courierConsignmentId && (
                      <>
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Consignment: {selectedOrder.courierConsignmentId}</span>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedOrderId(null)}
                      className="h-9 px-4 rounded-lg border border-slate-700 text-slate-300 font-semibold cursor-pointer"
                    >
                      Close
                    </button>
                    <button
                      type="submit"
                      disabled={savingOrder}
                      className="h-9 px-5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{savingOrder ? "Saving..." : "Save Order Changes"}</span>
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
