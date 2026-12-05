import { prisma } from "@/lib/prisma";

export async function logAdminAction(params: {
  adminUsername: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  details?: Record<string, any> | string | null;
  ipAddress?: string | null;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        adminUsername: params.adminUsername,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId || null,
        details:
          typeof params.details === "string"
            ? params.details
            : params.details
            ? JSON.stringify(params.details)
            : null,
        ipAddress: params.ipAddress || null,
      },
    });
  } catch (err) {
    console.error("[AuditLog] Failed to record action:", err);
  }
}
