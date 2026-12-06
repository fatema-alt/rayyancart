import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { verifyAdminToken } from "@/lib/auth";
import { maskSettingsForAdmin } from "@/lib/settingsStore";
import AdminDashboardClient from "./AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const cookieStore = cookies();
  const authCookie = cookieStore.get("rayyan_admin_auth");

  const adminToken = await verifyAdminToken(authCookie?.value);
  if (!adminToken) {
    redirect("/admin/login");
  }

  const dbAdmin = await prisma.adminUser.findUnique({
    where: { username: adminToken.username },
    select: { isActive: true },
  });
  if (!dbAdmin || !dbAdmin.isActive) {
    redirect("/admin/login");
  }

  let orders: any[] = [];
  let products: any[] = [];
  let settings: Record<string, string> = {};
  let users: any[] = [];
  let customers: any[] = [];
  let leads: any[] = [];
  let mediaAssets: any[] = [];
  let reviews: any[] = [];
  let coupons: any[] = [];
  let shippingZones: any[] = [];
  let cmsPages: any[] = [];
  let navItems: any[] = [];

  try {
    const [
      oRows,
      pRows,
      settingsRows,
      uRows,
      cRows,
      lRows,
      mRows,
      rRows,
      cpRows,
      szRows,
      cmsRows,
      navRows,
    ] = await Promise.all([
      prisma.order.findMany({
        include: { items: true },
        orderBy: { createdAt: "desc" },
        take: 250,
      }),
      prisma.product.findMany({
        orderBy: { createdAt: "desc" },
      }),
      prisma.siteSetting.findMany(),
      prisma.adminUser.findMany({
        select: {
          id: true,
          name: true,
          username: true,
          email: true,
          role: true,
          isActive: true,
          createdAt: true,
        },
        orderBy: { createdAt: "asc" },
      }),
      prisma.customer.findMany({
        orderBy: { updatedAt: "desc" },
        take: 250,
      }),
      prisma.abandonedCart.findMany({
        orderBy: { updatedAt: "desc" },
        take: 100,
      }),
      prisma.mediaAsset.findMany({
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
      prisma.review.findMany({
        include: { product: { select: { name: true, slug: true } } },
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
      prisma.coupon.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.shippingZone.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] }),
      prisma.cmsPage.findMany({ orderBy: { slug: "asc" } }),
      prisma.navigationItem.findMany({ orderBy: [{ location: "asc" }, { sortOrder: "asc" }] }),
    ]);

    orders = oRows;
    products = pRows;
    settingsRows.forEach((s) => {
      settings[s.key] = s.value;
    });
    settings = maskSettingsForAdmin(settings);
    users = uRows;
    customers = cRows;
    leads = lRows;
    mediaAssets = mRows;
    reviews = rRows;
    coupons = cpRows;
    shippingZones = szRows;
    cmsPages = cmsRows;
    navItems = navRows;
  } catch (err) {
    console.error("Admin data fetch error:", err);
  }

  return (
    <AdminDashboardClient
      initialOrders={orders}
      initialProducts={products}
      initialSettings={settings}
      initialUsers={users}
      initialCustomers={customers}
      initialLeads={leads}
      initialMediaAssets={mediaAssets}
      initialReviews={reviews}
      initialCoupons={coupons}
      initialShippingZones={shippingZones}
      initialCmsPages={cmsPages}
      initialNavItems={navItems}
    />
  );
}
