import type { ChurchEvent } from "@/lib/events/types";
import { eventDayKey } from "@/lib/events/types";

const weekdays = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

/** "YYYY-MM-DD" của một ô lịch (ngày cục bộ, không đổi múi giờ). */
function cellDayKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function buildCalendarDays(month: string) {
  const [year, monthIndex] = month.split("-").map(Number);
  const firstDay = new Date(year, monthIndex - 1, 1);
  const start = new Date(firstDay);
  start.setDate(firstDay.getDate() - firstDay.getDay());

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return date;
  });
}

type CalendarGridProps = {
  month: string;
  events: ChurchEvent[];
  today: Date;
  selectedEventId?: string;
  onSelect: (event: ChurchEvent) => void;
  onMonthChange: (month: string) => void;
};

export default function CalendarGrid({
  month,
  events,
  today,
  selectedEventId,
  onSelect,
  onMonthChange,
}: CalendarGridProps) {
  const days = buildCalendarDays(month);
  const activeMonth = Number(month.split("-")[1]) - 1;
  const changeMonth = (offset: number) => {
    const [year, monthNumber] = month.split("-").map(Number);
    const nextMonth = new Date(year, monthNumber - 1 + offset, 1);
    onMonthChange(
      `${nextMonth.getFullYear()}-${String(nextMonth.getMonth() + 1).padStart(2, "0")}`,
    );
  };

  const goToToday = () => {
    onMonthChange(
      `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`,
    );
  };

  return (
    <div className="liquid-readable p-6 md:p-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <p className="text-base font-semibold text-[#1d1d1f]">
            {new Intl.DateTimeFormat("vi-VN", {
              month: "long",
              year: "numeric",
            }).format(new Date(`${month}-01T00:00:00`))}
          </p>
          <p className="mt-1 text-xs text-[#6e6e73]">
            Hôm nay:{" "}
            {new Intl.DateTimeFormat("vi-VN", {
              weekday: "long",
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
            }).format(today)}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => changeMonth(-1)}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#3f4750] transition hover:bg-[#f5f5f7] hover:text-[#0066cc]"
            aria-label="Tháng trước"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
              <path d="m15 6-6 6 6 6" />
            </svg>
          </button>
          <button
            type="button"
            onClick={goToToday}
            className="h-8 shrink-0 whitespace-nowrap rounded-full bg-[#f5f5f7] px-4 text-xs font-semibold text-[#0066cc] transition hover:bg-[#e8f2ff]"
          >
            Hôm nay
          </button>
          <button
            type="button"
            onClick={() => changeMonth(1)}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#3f4750] transition hover:bg-[#f5f5f7] hover:text-[#0066cc]"
            aria-label="Tháng sau"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
              <path d="m9 6 6 6-6 6" />
            </svg>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2 text-center">
        {weekdays.map((day) => (
          <p key={day} className="pb-3 text-xs font-medium text-[#6e6e73]">
            {day}
          </p>
        ))}

        {days.map((day) => {
          const dayKey = cellDayKey(day);
          const dayEvents = events.filter((event) => eventDayKey(event.startsAt) === dayKey);
          const isOutsideMonth = day.getMonth() !== activeMonth;
          const isSelected = dayEvents.some((event) => event.id === selectedEventId);
          const isToday = dayKey === eventDayKey(today);

          return (
            <div
              key={day.toISOString()}
              className={[
                "relative flex aspect-square items-center justify-center rounded-[10px] text-sm",
                isOutsideMonth ? "text-[#d0d0d4]" : "text-[#8a8a8f]",
                isSelected ? "bg-[#0066cc] text-white shadow-[0_8px_18px_rgba(0,102,204,0.24)]" : "",
                isToday && !isSelected
                  ? "ring-2 ring-[#0066cc] ring-offset-2 text-[#0066cc] font-semibold"
                  : "",
              ].join(" ")}
            >
              {dayEvents.length > 0 ? (
                <button
                  type="button"
                  onClick={() => onSelect(dayEvents[0])}
                  title={dayEvents.map((event) => event.title).join("\n")}
                  className="flex h-full w-full flex-col items-center justify-center rounded-[10px]"
                >
                  <span>{day.getDate()}</span>
                  <span
                    className={[
                      "mt-1 h-1 w-1 rounded-full",
                      isSelected ? "bg-[#2997ff]" : "bg-[#0066cc]",
                    ].join(" ")}
                  />
                </button>
              ) : (
                <span>{day.getDate()}</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
