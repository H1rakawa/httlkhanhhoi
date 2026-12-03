"use client";

import { AdminSelect } from "@/com/admin/ui/AdminUi";
import { SearchIcon } from "@/com/admin/pray/AdminPrayerIcons";
import { eventCategories } from "@/com/calendar/calendarData";

function monthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function shiftMonth(month: string, delta: number) {
  const [year, monthNumber] = month.split("-").map(Number);
  return monthKey(new Date(year, monthNumber - 1 + delta, 1));
}

function buildMonthOptions(activeMonth: string) {
  return Array.from({ length: 25 }, (_, index) => {
    const value = shiftMonth(activeMonth, index - 12);
    const [year, monthNumber] = value.split("-").map(Number);
    return { value, label: `Tháng ${monthNumber}, ${year}` };
  });
}

const categoryOptions = eventCategories.map((category) => ({
  value: category,
  label: category === "Tất cả" ? "Mọi hoạt động" : category,
}));

type FilterSearchBarProps = {
  activeCategory: string;
  query: string;
  month: string;
  viewMode: "calendar" | "list";
  onCategoryChange: (category: string) => void;
  onQueryChange: (query: string) => void;
  onMonthChange: (month: string) => void;
  onViewModeChange: (mode: "calendar" | "list") => void;
};

export default function FilterSearchBar({
  activeCategory,
  query,
  month,
  viewMode,
  onCategoryChange,
  onQueryChange,
  onMonthChange,
  onViewModeChange,
}: FilterSearchBarProps) {
  return (
    <section className="mx-auto mt-8 w-[calc(100%_-_2rem)] max-w-7xl md:mt-10">
      <div className="liquid-glass flex flex-col gap-3 rounded-[24px] p-3 lg:flex-row lg:items-center">
        <label className="flex h-12 min-w-0 flex-1 items-center gap-3 rounded-[14px] bg-white/64 px-4 text-[#8a98a8] shadow-inner">
          <SearchIcon />
          <input
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Tìm kiếm sự kiện..."
            className="h-full min-w-0 flex-1 bg-transparent text-sm font-extrabold text-[#111827] outline-none placeholder:text-[#929baa]"
          />
        </label>

        <div className="grid gap-3 sm:grid-cols-3 lg:flex lg:shrink-0 lg:items-center">
          <AdminSelect
            label="Lọc theo hoạt động"
            value={activeCategory}
            onChange={onCategoryChange}
            options={categoryOptions}
          />

          <AdminSelect
            label="Chọn tháng"
            value={month}
            onChange={onMonthChange}
            options={buildMonthOptions(month)}
          />

          <div className="grid h-12 grid-cols-2 rounded-[14px] bg-white/54 p-1 shadow-inner lg:w-44 lg:shrink-0">
            {(["calendar", "list"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onViewModeChange(mode)}
                aria-pressed={viewMode === mode}
                className={[
                  "whitespace-nowrap rounded-[10px] text-sm font-extrabold transition",
                  viewMode === mode
                    ? "bg-white text-[#0066cc] shadow-[0_6px_16px_rgba(31,48,70,0.10)]"
                    : "text-[#6e6e73] hover:text-[#111827]",
                ].join(" ")}
              >
                {mode === "calendar" ? "Lịch" : "Danh sách"}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
