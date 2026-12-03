"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const PANEL_WIDTH = 300;

function Chevron({ direction }: { direction: "left" | "right" | "down" }) {
  const d = direction === "left" ? "m15 6-6 6 6 6" : direction === "right" ? "m9 6 6 6-6 6" : "m6 9 6 6 6-6";
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4 shrink-0"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

function cellClass(selected: boolean, current: boolean) {
  return [
    "h-11 rounded-[12px] text-sm font-extrabold tabular-nums transition-colors",
    selected
      ? "bg-[#0066cc] text-white shadow-[0_8px_18px_rgba(0,102,204,0.24)]"
      : current
        ? "bg-[#e8f2ff] text-[#0066cc] hover:bg-[#d9eaff]"
        : "text-[#344054] hover:bg-[#f3f7fb]",
  ].join(" ");
}

/**
 * Một nút "khoảng thời gian" hiển thị tháng/năm đang xem. Bấm mở bảng chọn: đổi năm bằng hai
 * mũi tên hoặc bấm vào năm để mở lưới năm, chọn tháng trong lưới 12 ô — chung một trigger.
 */
export default function MonthYearPicker({
  month,
  onChange,
}: {
  /** "YYYY-MM". */
  month: string;
  onChange: (month: string) => void;
}) {
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const panelId = useId();
  const [selectedYear, selectedMonth] = month.split("-").map(Number);
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(selectedYear);
  /** "months": lưới 12 tháng; "years": lưới 12 năm để nhảy nhanh. */
  const [view, setView] = useState<"months" | "years">("months");
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const now = new Date();
  const yearStart = viewYear - (((viewYear % 12) + 12) % 12);

  const openPanel = () => {
    setViewYear(selectedYear);
    setView("months");
    setOpen(true);
  };

  const pick = (monthNumber: number) => {
    onChange(`${viewYear}-${String(monthNumber).padStart(2, "0")}`);
    setOpen(false);
    triggerRef.current?.focus();
  };

  useLayoutEffect(() => {
    if (!open) return;
    const sync = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const height = panelRef.current?.offsetHeight ?? 0;
      const below = rect.bottom + 8;
      setPosition({
        top: below + height > window.innerHeight - 8 && rect.top - 8 - height > 8 ? rect.top - 8 - height : below,
        left: Math.min(Math.max(12, rect.right - PANEL_WIDTH), window.innerWidth - PANEL_WIDTH - 12),
      });
    };
    sync();
    window.addEventListener("resize", sync);
    window.addEventListener("scroll", sync, true);
    return () => {
      window.removeEventListener("resize", sync);
      window.removeEventListener("scroll", sync, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!panelRef.current?.contains(target) && !triggerRef.current?.contains(target)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => (open ? setOpen(false) : openPanel())}
        aria-label="Chọn tháng và năm"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        className={[
          "flex h-12 w-full items-center gap-3 rounded-[14px] bg-white pl-3 pr-3 text-left whitespace-nowrap text-sm font-extrabold text-[#111827] outline-none transition lg:w-[170px] lg:shrink-0",
          "shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_10px_24px_rgba(31,48,70,0.08)]",
          open ? "ring-2 ring-[#0066cc]/25" : "hover:bg-[#f8fbff] focus-visible:ring-2 focus-visible:ring-[#0066cc]/25",
        ].join(" ")}
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#e8f2ff] text-[#0066cc]">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
            <path d="M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z" />
          </svg>
        </span>
        <span className="min-w-0 flex-1 tabular-nums">
          {String(selectedMonth).padStart(2, "0")}/{selectedYear}
        </span>
        <span className={["transition-transform duration-200", open ? "rotate-180 text-[#0066cc]" : "text-[#3f4750]"].join(" ")}>
          <Chevron direction="down" />
        </span>
      </button>

      {open &&
        createPortal(
          <div
            ref={panelRef}
            id={panelId}
            role="dialog"
            aria-label="Chọn tháng và năm"
            className="fixed z-[100000] rounded-[20px] border border-[#e8edf5] bg-white p-3 shadow-[0_22px_60px_rgba(15,23,42,0.18)]"
            style={{ top: position.top, left: position.left, width: PANEL_WIDTH }}
          >
            <div className="flex items-center justify-between px-1 pb-3">
              <button
                type="button"
                onClick={() => setViewYear((year) => year - (view === "years" ? 12 : 1))}
                aria-label={view === "years" ? "12 năm trước" : "Năm trước"}
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#3f4750] transition hover:bg-[#f3f7fb] hover:text-[#0066cc]"
              >
                <Chevron direction="left" />
              </button>
              <button
                type="button"
                onClick={() => setView((current) => (current === "months" ? "years" : "months"))}
                aria-label={view === "months" ? `Năm ${viewYear}, bấm để chọn năm` : "Quay lại chọn tháng"}
                aria-live="polite"
                className="flex h-9 items-center gap-1.5 rounded-full px-3 text-base font-extrabold tabular-nums text-[#111827] transition hover:bg-[#f3f7fb] hover:text-[#0066cc]"
              >
                {view === "months" ? viewYear : `${yearStart} – ${yearStart + 11}`}
                <span className={["transition-transform duration-200", view === "years" ? "rotate-180" : ""].join(" ")}>
                  <Chevron direction="down" />
                </span>
              </button>
              <button
                type="button"
                onClick={() => setViewYear((year) => year + (view === "years" ? 12 : 1))}
                aria-label={view === "years" ? "12 năm sau" : "Năm sau"}
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#3f4750] transition hover:bg-[#f3f7fb] hover:text-[#0066cc]"
              >
                <Chevron direction="right" />
              </button>
            </div>

            {view === "years" ? (
              <div className="grid grid-cols-3 gap-1.5">
                {Array.from({ length: 12 }, (_, index) => yearStart + index).map((year) => {
                  const selected = year === viewYear;
                  const current = year === now.getFullYear();
                  return (
                    <button
                      key={year}
                      type="button"
                      onClick={() => {
                        setViewYear(year);
                        setView("months");
                      }}
                      aria-pressed={selected}
                      className={cellClass(selected, current)}
                    >
                      {year}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-1.5">
                {Array.from({ length: 12 }, (_, index) => index + 1).map((monthNumber) => {
                  const selected = viewYear === selectedYear && monthNumber === selectedMonth;
                  const current = viewYear === now.getFullYear() && monthNumber === now.getMonth() + 1;
                  return (
                    <button
                      key={monthNumber}
                      type="button"
                      onClick={() => pick(monthNumber)}
                      aria-pressed={selected}
                      className={cellClass(selected, current)}
                    >
                      Th {monthNumber}
                    </button>
                  );
                })}
              </div>
            )}

            <div className="mt-3 flex justify-end border-t border-[#eef2f6] pt-3">
              <button
                type="button"
                onClick={() => {
                  setViewYear(now.getFullYear());
                  onChange(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`);
                  setOpen(false);
                }}
                className="rounded-full px-3 py-1.5 text-xs font-extrabold text-[#0066cc] transition hover:bg-[#f0f6ff]"
              >
                Về tháng hiện tại
              </button>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
