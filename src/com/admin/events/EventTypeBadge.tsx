import { eventTypeColor } from "@/lib/events/typeColors";
import { eventTypeLabel, type EventTypeOption } from "./adminEventData";

/** Nhãn phân loại sự kiện tô theo màu cố định của phân loại. */
export default function EventTypeBadge({ types, slug }: { types: EventTypeOption[]; slug: string }) {
  const color = eventTypeColor(types.find((type) => type.slug === slug)?.color);
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-extrabold"
      style={{ backgroundColor: color.soft, color: color.text }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color.dot }} aria-hidden="true" />
      {eventTypeLabel(types, slug)}
    </span>
  );
}
