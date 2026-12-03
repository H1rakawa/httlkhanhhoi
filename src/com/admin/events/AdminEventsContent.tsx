"use client";

import { toast } from "@heroui/react";
import { useMemo, useState } from "react";
import Pagination from "@/com/lib/Pagination";
import {
  AdminConfirmDialog,
  AdminEmpty,
  AdminError,
  AdminPageHeader,
  AdminPanel,
  AdminSelect,
  AdminStatCards,
  AdminToolbar,
  Pill,
  primaryButtonClassName,
} from "@/com/admin/ui/AdminUi";
import { adminFetch, formatVnDateTime } from "@/com/admin/ui/adminClient";
import { MINISTRY_LABELS } from "@/lib/ministries";
import type { EventTypeColor } from "@/lib/events/typeColors";
import AddEventTypeDialog from "./AddEventTypeDialog";
import EventTypeBadge from "./EventTypeBadge";
import AdminEventActionMenu, { type EventQuickPatch } from "./AdminEventActionMenu";
import AdminEventForm, { type EventFormValues } from "./AdminEventForm";
import AdminEventRegistrations from "./AdminEventRegistrations";
import {
  EVENT_STATUS_LABELS,
  EVENT_STATUSES,
  eventStatusClassName,
  type AdminEvent,
  type AdminEventType,
  type EventTypeOption,
} from "./adminEventData";

const PAGE_SIZE = 10;

type TypeFilter = "all" | AdminEventType;
type StatusFilter = "all" | AdminEvent["status"];

/** Đã kết thúc hoặc đã huỷ: xếp sau các sự kiện còn hoạt động. */
const isClosed = (event: AdminEvent) => event.status === "ended" || event.status === "cancelled";

export default function AdminEventsContent({
  initialEvents,
  loadError,
  initialType,
  initialTypes,
}: {
  initialEvents: AdminEvent[];
  loadError: string | null;
  initialType: TypeFilter;
  initialTypes: EventTypeOption[];
}) {
  const [events, setEvents] = useState(initialEvents);
  const [query, setQuery] = useState("");
  const [type, setType] = useState<TypeFilter>(initialType);
  const [status, setStatus] = useState<StatusFilter>("all");
  const [types, setTypes] = useState(initialTypes);
  const [addingType, setAddingType] = useState<"filter" | "form" | null>(null);
  const [typeBusy, setTypeBusy] = useState(false);
  const [formType, setFormType] = useState<AdminEventType | null>(null);
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<AdminEvent | "new" | null>(null);
  const [registrationsFor, setRegistrationsFor] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [busyIds, setBusyIds] = useState<number[]>([]);
  const [cancelling, setCancelling] = useState<AdminEvent | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const result = events.filter(
      (event) =>
        (!q || `${event.title} ${event.location} ${event.description}`.toLowerCase().includes(q)) &&
        (type === "all" || event.type === type) &&
        (status === "all" || event.status === status),
    );
    // Sự kiện còn hoạt động trước (gần nhất trước), sau đó đã kết thúc / đã huỷ (mới nhất trước).
    return result.sort((a, b) => {
      const closedA = isClosed(a);
      const closedB = isClosed(b);
      if (closedA !== closedB) return closedA ? 1 : -1;
      return closedA ? b.startsAt.localeCompare(a.startsAt) : a.startsAt.localeCompare(b.startsAt);
    });
  }, [events, query, type, status]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageItems = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const upcoming = events.filter((event) => !isClosed(event));

  const reset = <T,>(setter: (value: T) => void) => (value: T) => {
    setPage(1);
    setter(value);
  };

  const replaceEvent = (event: AdminEvent) =>
    setEvents((current) => {
      const exists = current.some((item) => item.id === event.id);
      return exists ? current.map((item) => (item.id === event.id ? event : item)) : [event, ...current];
    });

  const save = async (values: EventFormValues) => {
    setBusy(true);
    try {
      const isNew = editing === "new";
      const { event } = await adminFetch<{ event: AdminEvent }>(
        isNew ? "/api/admin/events" : `/api/admin/events/${(editing as AdminEvent).id}`,
        { method: isNew ? "POST" : "PATCH", body: values },
      );
      replaceEvent(event);
      setEditing(null);
      setFormType(null);
      toast.success(isNew ? "Đã tạo sự kiện" : "Đã lưu sự kiện", { timeout: 3000 });
    } catch (error) {
      toast.danger("Chưa lưu được", {
        description: error instanceof Error ? error.message : "Vui lòng thử lại.",
        timeout: 4000,
      });
    } finally {
      setBusy(false);
    }
  };

  const remove = async (event: AdminEvent) => {
    setBusy(true);
    try {
      await adminFetch(`/api/admin/events/${event.id}`, { method: "DELETE" });
      setEvents((current) => current.filter((item) => item.id !== event.id));
      setEditing(null);
      setFormType(null);
      toast.success("Đã xoá sự kiện", { timeout: 3000 });
    } catch (error) {
      toast.danger("Chưa xoá được", {
        description: error instanceof Error ? error.message : "Vui lòng thử lại.",
        timeout: 4000,
      });
    } finally {
      setBusy(false);
    }
  };

  const quickUpdate = async (event: AdminEvent, patch: EventQuickPatch, done?: string) => {
    setBusyIds((current) => [...current, event.id]);
    try {
      const { event: updated } = await adminFetch<{ event: AdminEvent }>(`/api/admin/events/${event.id}`, {
        method: "PATCH",
        body: { quick: true, ...patch },
      });
      replaceEvent(updated);
      toast.success(done ?? "Đã cập nhật sự kiện", { timeout: 2500 });
    } catch (error) {
      toast.danger("Chưa cập nhật được", {
        description: error instanceof Error ? error.message : "Vui lòng thử lại.",
        timeout: 4000,
      });
    } finally {
      setBusyIds((current) => current.filter((id) => id !== event.id));
    }
  };

  const addType = async (label: string, color: EventTypeColor) => {
    setTypeBusy(true);
    try {
      const { type: created } = await adminFetch<{ type: EventTypeOption }>("/api/admin/event-types", {
        method: "POST",
        body: { label, color },
      });
      setTypes((current) => [...current, created]);
      if (addingType === "form") setFormType(created.slug);
      else {
        setPage(1);
        setType(created.slug);
      }
      setAddingType(null);
      toast.success(`Đã thêm phân loại “${created.label}”`, { timeout: 3000 });
    } catch (error) {
      toast.danger("Chưa thêm được phân loại", {
        description: error instanceof Error ? error.message : "Vui lòng thử lại.",
        timeout: 4000,
      });
    } finally {
      setTypeBusy(false);
    }
  };

  const registrationEvent = events.find((event) => event.id === registrationsFor) ?? null;

  return (
    <>
      <AdminPageHeader
        crumb="Sự kiện"
        title="Quản lý Sự kiện"
        description="Đăng sự kiện sinh hoạt và truyền giảng, mở đăng ký và điểm danh người tham dự."
        action={
          <button type="button" onClick={() => setEditing("new")} className={primaryButtonClassName}>
            + Tạo sự kiện
          </button>
        }
      />
      {loadError && <AdminError>{loadError}</AdminError>}

      <AdminStatCards
        items={[
          { label: "Sự kiện sắp tới", value: upcoming.length, tone: "navy" },
          {
            label: "Đang mở đăng ký",
            value: upcoming.filter((event) => event.registrationOpen).length,
            tone: "navy",
          },
          {
            label: "Người đăng ký (sắp tới)",
            value: upcoming.reduce((sum, event) => sum + event.registered, 0),
            tone: "navy",
          },
          {
            label: "Truyền giảng sắp tới",
            value: upcoming.filter((event) => event.type === "outreach").length,
            tone: "navy",
          },
        ]}
      />

      <AdminToolbar query={query} onQueryChange={reset(setQuery)} placeholder="Tìm theo tên, địa điểm…">
        <AdminSelect
          label="Loại"
          value={type}
          onChange={reset(setType)}
          options={[
            { value: "all", label: "Mọi loại" },
            ...types.map((option) => ({ value: option.slug, label: option.label })),
          ]}
          footerAction={{ label: "Thêm phân loại mới", onSelect: () => setAddingType("filter") }}
        />
        <AdminSelect
          label="Trạng thái"
          value={status}
          onChange={reset(setStatus)}
          options={[
            { value: "all", label: "Mọi trạng thái" },
            ...EVENT_STATUSES.map((value) => ({ value, label: EVENT_STATUS_LABELS[value] })),
          ]}
        />
      </AdminToolbar>

      <AdminPanel>
        {!pageItems.length ? (
          <AdminEmpty>
            {events.length
              ? "Không có sự kiện nào khớp bộ lọc."
              : "Chưa có sự kiện nào. Bấm “Tạo sự kiện” để đăng sự kiện đầu tiên."}
          </AdminEmpty>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="bg-white/60 text-xs font-black uppercase text-[#7f8796]">
                <tr>
                  <th className="px-5 py-3">Sự kiện</th>
                  <th className="px-4 py-3">Thời gian</th>
                  <th className="px-4 py-3">Loại</th>
                  <th className="px-4 py-3">Đăng ký</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="w-16 px-3 py-3" aria-label="Thao tác" />
                </tr>
              </thead>
              <tbody>
                {pageItems.map((event) => {
                  const rowBusy = busyIds.includes(event.id);
                  return (
                    <tr key={event.id} className="border-t border-white/70 align-top hover:bg-white/40">
                      <td className="px-5 py-4">
                        <div className="flex items-start gap-3">
                          {event.imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={event.imageUrl} alt="" className="h-12 w-16 shrink-0 rounded-[10px] object-cover" />
                          ) : (
                            <span className="h-12 w-16 shrink-0 rounded-[10px] bg-[#e7edf5]" />
                          )}
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => setEditing(event)}
                              className="text-left font-extrabold text-[#182230] hover:text-[#0066cc]"
                            >
                              {event.title}
                              {event.featured && <span className="ml-2 text-xs text-[#c28a00]">★ Nổi bật</span>}
                            </button>
                            <p className="mt-1 text-xs font-bold text-[#667085]">{event.location}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-xs font-bold text-[#344054]">
                        {formatVnDateTime(event.startsAt)}
                        {event.endsAt && <span className="block text-[#98a2b3]">→ {formatVnDateTime(event.endsAt)}</span>}
                      </td>
                      <td className="px-4 py-4 text-xs font-bold text-[#344054]">
                        <EventTypeBadge types={types} slug={event.type} />
                        <span className="mt-1.5 block text-[#98a2b3]">
                          {event.category}
                          {event.ministry && ` · ${MINISTRY_LABELS[event.ministry]}`}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <button
                          type="button"
                          onClick={() => setRegistrationsFor(event.id)}
                          className="text-left text-sm font-extrabold text-[#0066cc] hover:underline"
                        >
                          {event.registered} người
                        </button>
                        <span className="block text-xs font-bold text-[#98a2b3]">
                          {event.registrationOpen && !isClosed(event) ? "Đang mở đăng ký" : "Đóng đăng ký"}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <Pill className={eventStatusClassName[event.status]}>{EVENT_STATUS_LABELS[event.status]}</Pill>
                      </td>
                      <td className="px-3 py-3 text-right">
                        <AdminEventActionMenu
                          event={event}
                          busy={rowBusy || busy}
                          onEdit={() => setEditing(event)}
                          onRegistrations={() => setRegistrationsFor(event.id)}
                          onQuick={(patch) =>
                            quickUpdate(event, patch, patch.cancelled === false ? "Đã khôi phục sự kiện" : undefined)
                          }
                          onCancel={() => setCancelling(event)}
                          onDelete={() => remove(event)}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </AdminPanel>

      <div className="mt-5 flex flex-col items-center justify-between gap-3 text-xs font-bold text-[#667085] sm:flex-row">
        <span>
          {filtered.length} / {events.length} sự kiện
        </span>
        <Pagination page={currentPage} totalPages={totalPages} onPageChange={setPage} />
      </div>

      {editing && (
        <AdminEventForm
          key={editing === "new" ? "new" : editing.id}
          event={editing === "new" ? null : editing}
          defaultType={type === "all" ? "regular" : type}
          types={types}
          pickedType={formType}
          onAddType={() => setAddingType("form")}
          busy={busy}
          onClose={() => {
            setEditing(null);
            setFormType(null);
          }}
          onSubmit={save}
          onDelete={editing === "new" ? undefined : () => remove(editing)}
        />
      )}

      {cancelling && (
        <AdminConfirmDialog
          title="Huỷ sự kiện?"
          confirmLabel="Huỷ sự kiện"
          tone="danger"
          busy={busyIds.includes(cancelling.id)}
          onClose={() => setCancelling(null)}
          onConfirm={async () => {
            await quickUpdate(cancelling, { cancelled: true }, "Đã huỷ sự kiện");
            setCancelling(null);
          }}
        >
          <p>
            “{cancelling.title}” sẽ bị gỡ khỏi trang công khai và đóng đăng ký.
            {cancelling.registrationCount > 0 &&
              ` Hiện có ${cancelling.registrationCount} lượt đăng ký — hãy báo cho người đăng ký biết.`}
          </p>
          <p className="mt-2">Bạn có thể khôi phục lại sự kiện từ menu thao tác.</p>
        </AdminConfirmDialog>
      )}

      {addingType && (
        <AddEventTypeDialog
          types={types}
          busy={typeBusy}
          onSubmit={addType}
          onClose={() => setAddingType(null)}
        />
      )}

      {registrationEvent && (
        <AdminEventRegistrations
          event={registrationEvent}
          onClose={() => setRegistrationsFor(null)}
          onChanged={(registered, registrationCount) =>
            replaceEvent({ ...registrationEvent, registered, registrationCount })
          }
        />
      )}
    </>
  );
}
