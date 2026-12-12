import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/supabase/admin-auth";
import { deleteSubmissionById, logAdminAudit } from "@/lib/storage/data-store";

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const result = await deleteSubmissionById(id);
  if (!result.deleted) {
    return NextResponse.json({ error: "Submission not found." }, { status: 404 });
  }

  await logAdminAudit({
    adminEmail: session.email,
    action: "delete_submission",
    resourceType: "submission",
    resourceId: id,
  });

  return NextResponse.json(result);
}
