import {
  EVENT_CATEGORIES,
  EVENT_STATUS_LABELS,
  EVENT_STATUSES,
  type EventCategory,
  type EventStatus,
} from "@/lib/events/types";
import type { EventTypeColor } from "@/lib/events/typeColors";
import type { Ministry } from "@/lib/ministries";

/** Slug của phân loại (bảng event_types). "regular" và "outreach" là loại hệ thống. */
export type AdminEventType = string;

export type EventTypeOption = { slug: string; label: string; isSystem: boolean; color: EventTypeColor };

export type AdminEvent = {
  id: number;
  title: string;
  description: string;
  location: string;
  startsAt: string;
  endsAt: string | null;
  type: AdminEventType;
  category: EventCategory;
  /** Ban ngành phụ trách (có thể trống). */
  ministry: Ministry | null;
  imageUrl: string | null;
  mediaAssetId: string | null;
  /** Ban mục vụ đã huỷ sự kiện (giá trị duy nhất được lưu về trạng thái). */
  cancelled: boolean;
  /** Tính từ thời gian diễn ra và `cancelled` — xem eventStatus(). */
  status: EventStatus;
  schedule: string[];
  registrationOpen: boolean;
  featured: boolean;
  /** Tổng số người (attendees) của các đăng ký chưa huỷ. */
  registered: number;
  registrationCount: number;
  createdAt: string;
};

export type AdminRegistrationStatus = "registered" | "attended" | "cancelled";

export type AdminRegistration = {
  id: number;
  eventId: number;
  userId: string | null;
  fullName: string;
  phone: string | null;
  email: string | null;
  attendees: number;
  status: AdminRegistrationStatus;
  note: string | null;
  createdAt: string;
};

export const EVENT_TYPE_LABELS: Record<string, string> = {
  regular: "Sinh hoạt",
  outreach: "Truyền giảng",
};

/** Phân loại mặc định, dùng khi chưa tải được bảng event_types. */
export const DEFAULT_EVENT_TYPES: EventTypeOption[] = [
  { slug: "regular", label: "Sinh hoạt", isSystem: true, color: "blue" },
  { slug: "outreach", label: "Truyền giảng", isSystem: true, color: "orange" },
];

export function eventTypeLabel(types: EventTypeOption[], slug: string) {
  return types.find((type) => type.slug === slug)?.label ?? EVENT_TYPE_LABELS[slug] ?? slug;
}

/** "Thờ phượng Chúa Nhật" → "tho_phuong_chua_nhat". */
export function eventTypeSlug(label: string) {
  return label
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 40)
    .replace(/_+$/g, "");
}

export const REGISTRATION_STATUS_LABELS: Record<AdminRegistrationStatus, string> = {
  registered: "Đã đăng ký",
  attended: "Đã tham dự",
  cancelled: "Đã huỷ",
};

export { EVENT_CATEGORIES, EVENT_STATUS_LABELS, EVENT_STATUSES };

export const eventStatusClassName: Record<EventStatus, string> = {
  preparing: "bg-[#f2f4f7] text-[#475467]",
  upcoming: "bg-[#eaf3ff] text-[#0058b0]",
  ongoing: "bg-[#e7f6ec] text-[#1b7a3d]",
  ended: "bg-[#eef0f3] text-[#667085]",
  cancelled: "bg-[#fff1f0] text-[#b42318]",
};

export const registrationStatusClassName: Record<AdminRegistrationStatus, string> = {
  registered: "bg-[#eaf3ff] text-[#0058b0]",
  attended: "bg-[#e7f6ec] text-[#1b7a3d]",
  cancelled: "bg-[#fff1f0] text-[#b42318]",
};

export function isEventCategory(value: unknown): value is EventCategory {
  return typeof value === "string" && (EVENT_CATEGORIES as readonly string[]).includes(value);
}

export function isRegistrationStatus(value: unknown): value is AdminRegistrationStatus {
  return typeof value === "string" && value in REGISTRATION_STATUS_LABELS;
}
