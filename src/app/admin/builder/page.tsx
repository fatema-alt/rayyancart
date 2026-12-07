import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { verifyAdminToken } from "@/lib/auth";
import VisualPageBuilder from "@/components/admin/VisualPageBuilder";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Visual Page Builder | RayyanCart Admin",
};

export default async function AdminPageBuilderPage() {
  const cookieStore = cookies();
  const authCookie = cookieStore.get("rayyan_admin_auth");
  const adminToken = await verifyAdminToken(authCookie?.value);

  if (!adminToken) {
    redirect("/admin/login");
  }

  const dbAdmin = await prisma.adminUser.findUnique({
    where: { username: adminToken.username },
    select: { isActive: true, role: true },
  });

  if (!dbAdmin || !dbAdmin.isActive) {
    redirect("/admin/login");
  }

  if (dbAdmin.role !== "SUPER_ADMIN" && dbAdmin.role !== "MANAGER") {
    redirect("/admin");
  }

  return <VisualPageBuilder />;
}
