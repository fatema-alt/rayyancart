import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import Link from "next/link";
import OrderSuccessClient from "./OrderSuccessClient";
import { verifyAdminToken, verifyCustomerToken, getLast10Digits } from "@/lib/auth";
import { getPublicStorefrontBootstrap } from "@/lib/settingsStore";

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({
  params,
  searchParams,
}: {
  params: { orderId: string };
  searchParams?: { token?: string };
}) {
  const bootstrap = await getPublicStorefrontBootstrap();
  let order: any = null;
  try {
    order = await prisma.order.findUnique({
      where: { id: params.orderId },
      include: { items: true },
    });
  } catch (err) {
    console.error("Error loading order:", err);
  }

  if (!order) {
    return (
      <div className="max-w-md mx-auto text-center py-20 px-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">অর্ডারটি পাওয়া যায়নি</h2>
        <p className="text-xs text-slate-500 mt-2">অনুগ্রহ করে আপনার অর্ডার আইডি চেক করুন।</p>
        <Link href="/" className="inline-block mt-4 px-4 py-2 bg-amber-400 text-slate-950 text-xs font-bold rounded-lg">
          হোমপেজে ফিরে যান
        </Link>
      </div>
    );
  }

  // Authorize viewing order PII via publicToken, logged-in customer phone, or admin session
  const cookieStore = cookies();
  const tokenMatch =
    Boolean(order.publicToken) && searchParams?.token === order.publicToken;
  const custPhone = await verifyCustomerToken(cookieStore.get("rayyan_customer_session")?.value);
  const custLast10 = custPhone ? getLast10Digits(custPhone) : null;
  const admin = await verifyAdminToken(cookieStore.get("rayyan_admin_auth")?.value);

  const isOwner =
    tokenMatch ||
    Boolean(admin) ||
    Boolean(custLast10 && order.customerPhone.endsWith(custLast10));

  if (!isOwner) {
    return (
      <div className="max-w-md mx-auto text-center py-20 px-4 space-y-3">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">অর্ডার কনফার্মেশন #{order.orderNumber}</h2>
        <p className="text-xs text-purple-700 dark:text-purple-300">
          সম্পূর্ণ অর্ডার বিস্তারিত দেখতে আপনার অ্যাকাউন্টে লগইন করে অর্ডার ট্র্যাক করুন।
        </p>
        <Link href="/account?tab=track" className="inline-block px-5 py-2.5 bg-amber-400 text-slate-950 text-xs font-black rounded-xl">
          অর্ডার ট্র্যাক করুন
        </Link>
      </div>
    );
  }

  return <OrderSuccessClient order={order} whatsapp={bootstrap.contact.whatsapp} brandName={bootstrap.brand.name} />;
}
