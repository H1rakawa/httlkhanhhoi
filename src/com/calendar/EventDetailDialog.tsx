import { MINISTRY_LABELS } from "@/lib/ministries";
import { Button } from "@heroui/react";
import EventCover from "@/com/events/EventCover";
import type { ChurchEvent } from "@/lib/events/types";
import {
  EVENT_STATUS_LABELS,
  canRegister,
  formatEventDateTime,
  formatEventTimeRange,
} from "@/lib/events/types";

type EventDetailDialogProps = {
  event: ChurchEvent | null;
  isRegistered: boolean;
  onClose: () => void;
  onRegister: (event: ChurchEvent) => void;
};


export default function EventDetailDialog({
  event,
  isRegistered,
  onClose,
  onRegister,
}: EventDetailDialogProps) {
  if (!event) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#0f172a]/45 px-5 py-8 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={event.title}
        onClick={(clickEvent) => clickEvent.stopPropagation()}
        className="relative max-h-[92vh] w-full max-w-2xl overflow-auto rounded-[24px] border border-white bg-white/95 p-6 text-[#1d1d1f] shadow-[0_34px_100px_rgba(15,23,42,0.28)] md:p-8"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#3f4750] shadow-[0_6px_18px_rgba(15,23,42,0.14)] transition hover:bg-white hover:text-[#0066cc]"
          aria-label="Đóng"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="h-5 w-5" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
        <EventCover event={event} className="min-h-56 rounded-[14px]" sizes="672px" />
        <div className="mt-7">
          <p className="text-xs font-bold uppercase text-[#0066cc]">
            {event.category} · {EVENT_STATUS_LABELS[event.status]}
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-normal">{event.title}</h2>
        </div>

        <div className="mt-6 grid gap-3 text-sm text-[#424245]">
          <p>
            <span className="font-semibold">Thời gian:</span>{" "}
            {formatEventDateTime(event.startsAt, {
              weekday: "long",
              day: "2-digit",
              month: "long",
              year: "numeric",
            })}
            , {formatEventTimeRange(event)}
          </p>
          <p>
            <span className="font-semibold">Địa điểm:</span> {event.location}
          </p>
          {event.ministry && (
            <p>
              <span className="font-semibold">Phụ trách:</span> {MINISTRY_LABELS[event.ministry]}
            </p>
          )}
          {event.registered > 0 && (
            <p>
              <span className="font-semibold">Đã đăng ký:</span> {event.registered} người
            </p>
          )}
        </div>

        {event.description && (
          <p className="mt-6 whitespace-pre-line text-base leading-8 text-[#6e6e73]">
            {event.description}
          </p>
        )}

        {event.schedule.length > 0 && (
          <div className="mt-6 rounded-[16px] border border-white/80 bg-white/50 p-4">
            <p className="text-sm font-semibold">Lịch trình</p>
            <ul className="mt-3 grid gap-2">
              {event.schedule.map((item) => (
                <li key={item} className="rounded-[10px] bg-white/62 px-4 py-2 text-sm text-[#626a75]">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}

        {(isRegistered || canRegister(event)) && (
          <div className="mt-8 flex">
            <Button
              onPress={() => onRegister(event)}
              isDisabled={isRegistered}
              className="h-11 rounded-full bg-[#0066cc] px-7 font-semibold text-white disabled:opacity-50"
            >
              {isRegistered ? "Đã đăng ký" : "Tham gia ngay"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
