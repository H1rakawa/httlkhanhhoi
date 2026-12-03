/** 10 màu chọn cho phân loại sự kiện (khớp ràng buộc event_types_color_valid). */
export const EVENT_TYPE_COLORS = {
  blue: { label: "Xanh dương", text: "#0058b0", dot: "#0066cc", soft: "#e8f2ff" },
  sky: { label: "Xanh trời", text: "#026aa2", dot: "#0ba5ec", soft: "#e6f6fe" },
  teal: { label: "Xanh ngọc", text: "#107569", dot: "#15b79e", soft: "#e6f8f5" },
  green: { label: "Xanh lá", text: "#1b7a3d", dot: "#17b26a", soft: "#e7f6ec" },
  lime: { label: "Xanh nõn chuối", text: "#4f7a0f", dot: "#84cc16", soft: "#f1f9e2" },
  amber: { label: "Vàng", text: "#a15c07", dot: "#f5b20b", soft: "#fef6e0" },
  orange: { label: "Cam", text: "#b93815", dot: "#f97316", soft: "#fff0e6" },
  red: { label: "Đỏ", text: "#b42318", dot: "#f04438", soft: "#fff1f0" },
  pink: { label: "Hồng", text: "#c11574", dot: "#ee46bc", soft: "#fdeef8" },
  violet: { label: "Tím", text: "#6927da", dot: "#7a5af8", soft: "#f2efff" },
} as const;

export type EventTypeColor = keyof typeof EVENT_TYPE_COLORS;

export const EVENT_TYPE_COLOR_KEYS = Object.keys(EVENT_TYPE_COLORS) as EventTypeColor[];

export function isEventTypeColor(value: unknown): value is EventTypeColor {
  return typeof value === "string" && value in EVENT_TYPE_COLORS;
}

/** Màu của một phân loại; slug lạ hoặc chưa có màu thì dùng xanh dương. */
export function eventTypeColor(color: string | null | undefined) {
  return EVENT_TYPE_COLORS[isEventTypeColor(color) ? color : "blue"];
}
