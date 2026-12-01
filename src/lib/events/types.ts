export const EVENT_CATEGORIES = [
  "Thờ phượng",
  "Đào tạo",
  "Thiện nguyện",
  "Giới trẻ",
] as const;

export type EventCategory = (typeof EVENT_CATEGORIES)[number];
/**
 * Trạng thái hiển thị của sự kiện. Chỉ "cancelled" được lưu (cột events.status); các trạng thái
 * còn lại tính từ thời gian diễn ra so với hiện tại — xem eventStatus().
 */
export type EventStatus = "preparing" | "upcoming" | "ongoing" | "ended" | "cancelled";

/** Sự kiện đã chuẩn hoá từ bảng public.events, dùng chung cho /calendar và /preachout. */
export type ChurchEvent = {
  id: string;
  title: string;
  description: string;
  location: string;
  /** ISO timestamp của giờ bắt đầu. */
  startsAt: string;
  endsAt: string | null;
  /** "regular", "outreach" hoặc slug phân loại do ban mục vụ thêm. */
  type: string;
  category: EventCategory;
  capacity: number | null;
  registered: number;
  imageUrl: string | null;
  status: EventStatus;
  schedule: string[];
  registrationOpen: boolean;
  featured: boolean;
};

export type EventViewer = {
  loggedIn: boolean;
  name: string | null;
  email: string | null;
  phone: string | null;
  isStaff: boolean;
};

export const EVENT_STATUS_LABELS: Record<EventStatus, string> = {
  preparing: "Đang chuẩn bị",
  upcoming: "Sắp diễn ra",
  ongoing: "Đang diễn ra",
  ended: "Đã kết thúc",
  cancelled: "Đã huỷ",
};

export const EVENT_STATUSES = Object.keys(EVENT_STATUS_LABELS) as EventStatus[];

export const EVENT_TIME_ZONE = "Asia/Ho_Chi_Minh";

/** Còn hơn ngần này ngày mới diễn ra thì là "Đang chuẩn bị", ít hơn là "Sắp diễn ra". */
export const PREPARING_THRESHOLD_DAYS = 7;

const DAY_MS = 24 * 60 * 60 * 1000;
/** Việt Nam cố định UTC+7, không có giờ mùa hè. */
const VN_OFFSET_MS = 7 * 60 * 60 * 1000;

/** 00:00 (giờ Việt Nam) của ngày chứa thời điểm `ms`. */
function vnDayStart(ms: number) {
  return Math.floor((ms + VN_OFFSET_MS) / DAY_MS) * DAY_MS - VN_OFFSET_MS;
}

/** Thời điểm kết thúc: endsAt, hoặc hết ngày bắt đầu (giờ VN) — khớp hàm SQL public.event_ends_at. */
export function eventEndsAt(startsAt: string, endsAt: string | null) {
  return endsAt ? new Date(endsAt).getTime() : vnDayStart(new Date(startsAt).getTime()) + DAY_MS;
}

/**
 * Trạng thái theo thời gian:
 * - đã huỷ: ban mục vụ huỷ (lưu trong DB);
 * - đã kết thúc: đã qua thời điểm kết thúc;
 * - đang diễn ra: từ đầu ngày bắt đầu (giờ VN) tới khi kết thúc;
 * - sắp diễn ra: còn không quá 7 ngày; đang chuẩn bị: còn hơn 7 ngày.
 */
export function eventStatus(
  event: { startsAt: string; endsAt: string | null; cancelled: boolean },
  now: number = Date.now(),
): EventStatus {
  if (event.cancelled) return "cancelled";
  if (now >= eventEndsAt(event.startsAt, event.endsAt)) return "ended";
  const start = new Date(event.startsAt).getTime();
  if (now >= vnDayStart(start)) return "ongoing";
  return start - now > PREPARING_THRESHOLD_DAYS * DAY_MS ? "preparing" : "upcoming";
}

/** Sự kiện còn nhận đăng ký không (khớp với trigger guard_event_registration). */
export function canRegister(event: ChurchEvent) {
  if (!event.registrationOpen) return false;
  if (event.status === "ended" || event.status === "cancelled") return false;
  if (event.capacity !== null && event.registered >= event.capacity) return false;
  return true;
}

export function remainingSeats(event: ChurchEvent) {
  return event.capacity === null ? null : Math.max(event.capacity - event.registered, 0);
}

export function formatEventDateTime(
  value: string,
  options: Intl.DateTimeFormatOptions,
) {
  return new Intl.DateTimeFormat("vi-VN", { timeZone: EVENT_TIME_ZONE, ...options }).format(
    new Date(value),
  );
}

/** "HH:mm - HH:mm" theo giờ Việt Nam. */
export function formatEventTimeRange(event: ChurchEvent) {
  const time = { hour: "2-digit", minute: "2-digit" } as const;
  const start = formatEventDateTime(event.startsAt, time);
  return event.endsAt ? `${start} - ${formatEventDateTime(event.endsAt, time)}` : start;
}

/** "YYYY-MM" theo giờ Việt Nam, để lọc theo tháng. */
export function eventMonthKey(value: string | Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: EVENT_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
  }).formatToParts(typeof value === "string" ? new Date(value) : value);
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  return `${year}-${month}`;
}

/** "YYYY-MM-DD" theo giờ Việt Nam, để đặt sự kiện vào đúng ô ngày. */
export function eventDayKey(value: string | Date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: EVENT_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(typeof value === "string" ? new Date(value) : value);
}

/** Link "Thêm vào Google Calendar" cho sự kiện. */
export function googleCalendarUrl(event: ChurchEvent) {
  const toStamp = (value: string) =>
    new Date(value).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const end =
    event.endsAt ?? new Date(new Date(event.startsAt).getTime() + 60 * 60 * 1000).toISOString();
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: event.title,
    dates: `${toStamp(event.startsAt)}/${toStamp(end)}`,
    details: event.description,
    location: event.location,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
