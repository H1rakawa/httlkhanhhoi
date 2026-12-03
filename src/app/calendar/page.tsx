import type { Metadata } from "next";
import Image from "next/image";
import Footer from "@/com/Footer";
import Header from "@/com/Header";
import CalendarBackdrop from "@/com/calendar/CalendarBackdrop";
import CalendarPageClient from "@/com/calendar/CalendarPageClient";
import { DEFAULT_EVENT_TYPES } from "@/com/admin/events/adminEventData";
import { getEventTypes } from "@/lib/admin/events";
import { getEvents, getEventViewer } from "@/lib/events/events";
import type { ChurchEvent } from "@/lib/events/types";

export const metadata: Metadata = {
  title: "Lịch sự kiện",
  description: "Lịch nhóm thờ phượng, sinh hoạt và các sự kiện sắp tới của Hội Thánh.",
  alternates: { canonical: "/calendar" },
};

export default async function CalendarPage() {
  const [eventsResult, { viewer, registeredEventIds }, eventTypes] = await Promise.all([
    getEvents({ excludeType: "outreach" })
      .then((events) => ({ events, error: null }))
      .catch((error: unknown) => ({
        events: [] as ChurchEvent[],
        error: error instanceof Error ? error.message : "Không thể tải lịch sinh hoạt.",
      })),
    getEventViewer(),
    getEventTypes().catch(() => DEFAULT_EVENT_TYPES),
  ]);
  // Truyền giảng có trang riêng (/preachout) nên không có trên lịch lẫn bộ lọc.
  const filterTypes = eventTypes.filter((type) => type.slug !== "outreach");

  return (
    <main className="relative min-h-screen overflow-clip bg-transparent text-[#1d1d1f]">
      <CalendarBackdrop />
      <Header activePath="/calendar" />
      <section className="relative z-10 isolate flex min-h-[560px] items-center justify-center overflow-hidden px-5 pt-14 text-center">
        <Image
          src="/images/parallax-background.png"
          alt="Bữa tiệc cưới Ca-na"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-88"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.22),rgba(244,247,251,0.34)_70%,rgba(244,247,251,0.5)_100%)]" />
        <div className="liquid-glass relative z-10 mx-auto w-full max-w-7xl px-8 py-12 md:px-16 md:py-16">
          <p className="mx-auto w-fit rounded-full border border-white bg-white/75 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#0066cc]">
            Lịch sinh hoạt
          </p>
          <h1 className="mx-auto mt-6 max-w-3xl text-5xl font-semibold tracking-normal md:text-6xl">
            Gắn Kết Trong
            <span className="block text-[#0066cc]">Ân Điển</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-[#6e6e73]">
            Theo dõi lịch thờ phượng, học Kinh Thánh, thiện nguyện và các buổi
            nhóm của HTTL. Khánh Hội.
          </p>
        </div>
      </section>
      <div className="relative z-10">
        <CalendarPageClient
          events={eventsResult.events}
          eventTypes={filterTypes}
          viewer={viewer}
          registeredEventIds={registeredEventIds}
          loadError={eventsResult.error}
        />
        <Footer />
      </div>
    </main>
  );
}
