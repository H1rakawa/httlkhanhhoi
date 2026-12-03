"use client";

import { AdminSelect } from "@/com/admin/ui/AdminUi";
import { SearchIcon } from "@/com/admin/pray/AdminPrayerIcons";
import type { EventTypeOption } from "@/com/admin/events/adminEventData";
import MonthYearPicker from "@/com/calendar/MonthYearPicker";
import { MINISTRIES, MINISTRY_LABELS } from "@/lib/ministries";

export const ALL = "all";

const MINISTRY_OPTIONS = [
  { value: ALL, label: "Mọi ban ngành" },
  ...MINISTRIES.map((value) => ({ value, label: MINISTRY_LABELS[value] })),
];

type FilterSearchBarProps = {
  eventTypes: EventTypeOption[];
  activeType: string;
  activeMinistry: string;
  query: string;
  /** "YYYY-MM". */
  month: string;
  onTypeChange: (type: string) => void;
  onMinistryChange: (ministry: string) => void;
  onQueryChange: (query: string) => void;
  onMonthChange: (month: string) => void;
};

export default function FilterSearchBar({
  eventTypes,
  activeType,
  activeMinistry,
  query,
  month,
  onTypeChange,
  onMinistryChange,
  onQueryChange,
  onMonthChange,
}: FilterSearchBarProps) {
  const typeOptions = [
    { value: ALL, label: "Mọi hoạt động" },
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

        <div className="grid gap-3 sm:grid-cols-3 lg:flex lg:shrink-0 lg:items-center">
          <AdminSelect label="Lọc theo loại sự kiện" value={activeType} onChange={onTypeChange} options={typeOptions} />
          <AdminSelect
            label="Lọc theo ban ngành phụ trách"
            value={activeMinistry}
            onChange={onMinistryChange}
            options={MINISTRY_OPTIONS}
          />
          <MonthYearPicker month={month} onChange={onMonthChange} />
        </div>
      </div>
    </section>
  );
}
