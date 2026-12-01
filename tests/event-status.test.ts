import { describe, expect, it } from "vitest";
import { eventEndsAt, eventStatus } from "@/lib/events/types";

// 10/12/2026 19:00 giờ VN = 12:00 UTC.
const start = "2026-12-10T12:00:00.000Z";
const at = (iso: string) => new Date(iso).getTime();
const status = (now: string, overrides: Partial<{ endsAt: string | null; cancelled: boolean }> = {}) =>
  eventStatus({ startsAt: start, endsAt: null, cancelled: false, ...overrides }, at(now));

describe("eventStatus", () => {
  it("còn hơn 7 ngày: đang chuẩn bị", () => {
    expect(status("2026-12-01T00:00:00.000Z")).toBe("preparing");
    expect(status("2026-12-03T11:59:00.000Z")).toBe("preparing");
  });

  it("còn trong vòng 7 ngày: sắp diễn ra", () => {
    expect(status("2026-12-03T12:00:00.000Z")).toBe("upcoming");
    // 23:59 ngày 9/12 giờ VN.
    expect(status("2026-12-09T16:59:00.000Z")).toBe("upcoming");
  });

  it("trong ngày diễn ra (giờ VN): đang diễn ra", () => {
    // 00:00 ngày 10/12 giờ VN, trước giờ bắt đầu.
    expect(status("2026-12-09T17:00:00.000Z")).toBe("ongoing");
    expect(status("2026-12-10T15:00:00.000Z")).toBe("ongoing");
  });

  it("không có giờ kết thúc: hết ngày (giờ VN) là đã kết thúc", () => {
    expect(status("2026-12-10T16:59:59.000Z")).toBe("ongoing");
    expect(status("2026-12-10T17:00:00.000Z")).toBe("ended");
  });

  it("có giờ kết thúc: qua giờ đó là đã kết thúc, sự kiện nhiều ngày vẫn đang diễn ra", () => {
    expect(status("2026-12-10T14:00:00.000Z", { endsAt: "2026-12-10T14:00:00.000Z" })).toBe("ended");
    expect(status("2026-12-11T05:00:00.000Z", { endsAt: "2026-12-12T10:00:00.000Z" })).toBe("ongoing");
  });

  it("đã huỷ luôn là đã huỷ", () => {
    expect(status("2026-12-01T00:00:00.000Z", { cancelled: true })).toBe("cancelled");
    expect(status("2026-12-20T00:00:00.000Z", { cancelled: true })).toBe("cancelled");
  });
});

describe("eventEndsAt", () => {
  it("không có giờ kết thúc thì là 00:00 ngày hôm sau theo giờ VN", () => {
    expect(new Date(eventEndsAt(start, null)).toISOString()).toBe("2026-12-10T17:00:00.000Z");
  });
});
