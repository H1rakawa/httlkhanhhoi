import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/admin/contact";
import { createEventType, getEventTypes } from "@/lib/admin/events";
import { logAdminActivity } from "@/lib/admin/prayers";
import { badRequest, readJsonBody, requireStaffApi } from "@/lib/admin/staff";

const FORBIDDEN = "Bạn không có quyền quản lý sự kiện.";

export async function GET() {
  const staff = await requireStaffApi(FORBIDDEN);
  if ("error" in staff) return staff.error;
  try {
    return NextResponse.json({ types: await getEventTypes(staff.accessToken) });
  } catch (error) {
    return errorResponse(error, "Không thể tải phân loại sự kiện.");
  }
}

/** Thêm phân loại sự kiện mới: body { label, color }. */
export async function POST(request: Request) {
  const staff = await requireStaffApi(FORBIDDEN);
  if ("error" in staff) return staff.error;

  const body = await readJsonBody(request);
  if (!body) return badRequest("Dữ liệu không hợp lệ.");

  try {
    const type = await createEventType(staff.accessToken, staff.userId, body.label, body.color);
    await logAdminActivity(staff.accessToken, staff.userId, [
      { action: "create", targetTable: "event_types", targetId: type.slug, metadata: { title: type.label } },
    ]);
    return NextResponse.json({ type }, { status: 201 });
  } catch (error) {
    return errorResponse(error, "Không thể thêm phân loại.", 400);
  }
}
