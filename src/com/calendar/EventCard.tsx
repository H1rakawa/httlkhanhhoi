import EventCover from "@/com/events/EventCover";
import type { EventTypeOption } from "@/com/admin/events/adminEventData";
import type { ChurchEvent } from "@/lib/events/types";
import { eventTypeColor } from "@/lib/events/typeColors";
import { formatEventDateTime } from "@/lib/events/types";
import { MINISTRY_LABELS } from "@/lib/ministries";

type EventCardProps = {
  event: ChurchEvent;
  /** Phân loại của sự kiện (để lấy tên và màu). */
  eventType?: EventTypeOption;
  onSelect: (event: ChurchEvent) => void;
};

/** Thẻ sự kiện gọn ở cột "Sắp diễn ra" của trang lịch. */
export default function EventCard({ event, eventType, onSelect }: EventCardProps) {
  const color = eventTypeColor(eventType?.color);
  return (
    <article className="liquid-readable p-3">
      <div className="grid grid-cols-[86px_1fr] gap-4">
        <button
          type="button"
          onClick={() => onSelect(event)}
          className="block min-h-20 overflow-hidden rounded-[8px]"
          aria-label={`Xem chi tiết ${event.title}`}
        >
          <EventCover event={event} className="h-full min-h-20" sizes="200px" />
        </button>
        <div>
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase" style={{ color: color.text }}>
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color.dot }} aria-hidden="true" />
            {eventType?.label ?? event.category}
          </p>
          <h3 className="mt-1 text-sm font-semibold text-[#1d1d1f]">{event.title}</h3>
          <p className="mt-2 text-xs text-[#6e6e73]">
            {formatEventDateTime(event.startsAt, {
              hour: "2-digit",
              minute: "2-digit",
              day: "2-digit",
              month: "long",
            })}{" "}
            · {event.location}
          </p>
          {event.ministry && (
            <p className="mt-1 text-xs font-medium text-[#424245]">{MINISTRY_LABELS[event.ministry]}</p>
          )}
          <button
            type="button"
            onClick={() => onSelect(event)}
            className="mt-3 text-xs font-semibold text-[#0066cc] hover:underline"
          >
            Xem chi tiết →
          </button>
        </div>
      </div>
    </article>
  );
}
