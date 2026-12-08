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
    select: { id: true, name: true, username: true, role: true, isActive: true },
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
  let gatewayStatus = { steadfast: false, pathao: false, bkash: false, stripe: false };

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
        include: {
          items: true,
          transactions: { orderBy: { createdAt: "desc" } },
        },
        orderBy: { createdAt: "desc" },
        take: 250,
      }),
      prisma.product.findMany({
        include: { variants: { orderBy: { createdAt: "asc" } } },
        orderBy: { createdAt: "desc" },
      }),
      prisma.siteSetting.findMany(),
      dbAdmin.role === "SUPER_ADMIN"
        ? prisma.adminUser.findMany({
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
          })
        : Promise.resolve([]),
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
    const rawSettings: Record<string, string> = {};
    settingsRows.forEach((s) => {
      rawSettings[s.key] = s.value;
    });
    gatewayStatus = {
      steadfast: Boolean(
        (rawSettings["steadfast_api_key"] || process.env.STEADFAST_API_KEY) &&
          (rawSettings["steadfast_secret"] || process.env.STEADFAST_SECRET_KEY)
      ),
      pathao: Boolean(
        (rawSettings["pathao_client_id"] || process.env.PATHAO_CLIENT_ID) &&
          (rawSettings["pathao_client_secret"] || process.env.PATHAO_CLIENT_SECRET) &&
          (rawSettings["pathao_username"] || process.env.PATHAO_USERNAME) &&
          (rawSettings["pathao_password"] || process.env.PATHAO_PASSWORD)
      ),
      bkash: Boolean(
        (rawSettings["bkash_app_key"] || process.env.BKASH_APP_KEY) &&
          (rawSettings["bkash_secret"] || rawSettings["bkash_app_secret"] || process.env.BKASH_APP_SECRET) &&
          (rawSettings["bkash_username"] || process.env.BKASH_USERNAME) &&
          (rawSettings["bkash_password"] || process.env.BKASH_PASSWORD)
      ),
      stripe: Boolean(rawSettings["stripe_secret_key"] || process.env.STRIPE_SECRET_KEY),
    };
    settings = maskSettingsForAdmin(rawSettings);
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
      currentAdmin={{
        name: dbAdmin.name,
        username: dbAdmin.username,
        role: dbAdmin.role,
      }}
      gatewayStatus={gatewayStatus}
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
