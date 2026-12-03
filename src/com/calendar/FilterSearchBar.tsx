"use client";

import { AdminSelect } from "@/com/admin/ui/AdminUi";
import { SearchIcon } from "@/com/admin/pray/AdminPrayerIcons";
import type { EventTypeOption } from "@/com/admin/events/adminEventData";

export const ALL_TYPES = "all";

const MONTH_OPTIONS = Array.from({ length: 12 }, (_, index) => ({
  value: String(index + 1).padStart(2, "0"),
  label: `Tháng ${index + 1}`,
}));

/** Năm hiện tại −3 … +3, luôn gồm cả năm đang chọn. */
function buildYearOptions(selectedYear: string) {
  const current = new Date().getFullYear();
  const years = new Set(Array.from({ length: 7 }, (_, index) => current - 3 + index));
  years.add(Number(selectedYear));
  return [...years].sort((a, b) => a - b).map((year) => ({ value: String(year), label: `Năm ${year}` }));
}

type FilterSearchBarProps = {
  eventTypes: EventTypeOption[];
  activeType: string;
  query: string;
  /** "YYYY-MM". */
  month: string;
  onTypeChange: (type: string) => void;
  onQueryChange: (query: string) => void;
  onMonthChange: (month: string) => void;
};

export default function FilterSearchBar({
  eventTypes,
  activeType,
  query,
  month,
  onTypeChange,
  onQueryChange,
  onMonthChange,
}: FilterSearchBarProps) {
  const [year, monthNumber] = month.split("-");
  const typeOptions = [
    { value: ALL_TYPES, label: "Mọi hoạt động" },
    ...eventTypes.map((type) => ({ value: type.slug, label: type.label })),
  ];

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

        <div className="grid gap-3 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)] lg:flex lg:shrink-0 lg:items-center">
          <AdminSelect label="Lọc theo loại sự kiện" value={activeType} onChange={onTypeChange} options={typeOptions} />
          <div className="grid grid-cols-2 gap-3 sm:col-span-2 lg:flex">
            <div className="lg:w-[150px] lg:[&>button]:min-w-0">
              <AdminSelect
                label="Chọn tháng"
                value={monthNumber}
                onChange={(next) => onMonthChange(`${year}-${next}`)}
                options={MONTH_OPTIONS}
              />
            </div>
            <div className="lg:w-[150px] lg:[&>button]:min-w-0">
              <AdminSelect
                label="Chọn năm"
                value={year}
                onChange={(next) => onMonthChange(`${next}-${monthNumber}`)}
                options={buildYearOptions(year)}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
