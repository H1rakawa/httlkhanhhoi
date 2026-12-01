import { describe, expect, it } from "vitest";
import { eventTypeLabel, eventTypeSlug, DEFAULT_EVENT_TYPES } from "@/com/admin/events/adminEventData";

describe("eventTypeSlug", () => {
  it("bỏ dấu tiếng Việt và nối bằng gạch dưới", () => {
    expect(eventTypeSlug("Hội đồng")).toBe("hoi_dong");
    expect(eventTypeSlug("  Thờ phượng Chúa Nhật! ")).toBe("tho_phuong_chua_nhat");
    expect(eventTypeSlug("Đám cưới")).toBe("dam_cuoi");
  });

  it("giới hạn 40 ký tự, không kết thúc bằng gạch dưới", () => {
    const slug = eventTypeSlug("a".repeat(39) + " b c");
    expect(slug.length).toBeLessThanOrEqual(40);
    expect(slug.endsWith("_")).toBe(false);
  });
});

describe("eventTypeLabel", () => {
  it("lấy nhãn theo danh sách, rơi về slug khi không biết", () => {
    expect(eventTypeLabel(DEFAULT_EVENT_TYPES, "outreach")).toBe("Truyền giảng");
    expect(eventTypeLabel([], "regular")).toBe("Sinh hoạt");
    expect(eventTypeLabel([], "la")).toBe("la");
  });
});
