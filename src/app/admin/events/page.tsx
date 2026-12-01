import AdminShell from "@/com/admin/AdminShell";
import AdminEventsContent from "@/com/admin/events/AdminEventsContent";
import { DEFAULT_EVENT_TYPES, type AdminEvent, type EventTypeOption } from "@/com/admin/events/adminEventData";
import { getAdminEvents, getEventTypes } from "@/lib/admin/events";
import { requireStaffPage } from "@/lib/admin/staff";

export const metadata = {
  title: "Quản lý sự kiện",
};

type AdminEventsPageProps = {
  searchParams: Promise<{ type?: string }>;
};

export default async function AdminEventsPage({ searchParams }: AdminEventsPageProps) {
  const { account, accessToken } = await requireStaffPage();
  const { type } = await searchParams;

  let events: AdminEvent[] = [];
  let types: EventTypeOption[] = DEFAULT_EVENT_TYPES;
  let loadError: string | null = null;
  const [eventsResult, typesResult] = await Promise.allSettled([
    getAdminEvents(accessToken),
    getEventTypes(accessToken),
  ]);
  if (eventsResult.status === "fulfilled") events = eventsResult.value;
  else loadError = "Không tải được danh sách sự kiện. Vui lòng tải lại trang.";
  if (typesResult.status === "fulfilled" && typesResult.value.length) types = typesResult.value;

  return (
    <AdminShell account={account} activeHref="/admin/events">
      <AdminEventsContent
        initialEvents={events}
        loadError={loadError}
        initialType={type && types.some((option) => option.slug === type) ? type : "all"}
        initialTypes={types}
      />
    </AdminShell>
  );
}
