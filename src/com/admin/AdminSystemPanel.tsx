"use client";

import { toast } from "@heroui/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { adminFetch, formatVnDate } from "@/com/admin/ui/adminClient";
import type { AdminProgressItem, AdminTodo, AdminTodoItem, AdminTodoKey } from "@/lib/admin/overview";

type QuickAction = {
  label: string;
  tone: "primary" | "ghost";
  done: string;
  run: (item: AdminTodoItem) => Promise<unknown>;
};

/** Thao tác nhanh ngay trong bảng điều khiển cho từng loại việc. */
const QUICK_ACTIONS: Partial<Record<AdminTodoKey, QuickAction[]>> = {
  prayers: [
    {
      label: "Duyệt",
      tone: "primary",
      done: "Đã duyệt lời cầu thay",
      run: (item) => adminFetch("/api/admin/prayers", { method: "PATCH", body: { ids: [item.id], status: "approved" } }),
    },
    {
      label: "Từ chối",
      tone: "ghost",
      done: "Đã từ chối lời cầu thay",
      run: (item) => adminFetch("/api/admin/prayers", { method: "PATCH", body: { ids: [item.id], status: "rejected" } }),
    },
  ],
  testimonies: [
    {
      label: "Duyệt",
      tone: "primary",
      done: "Đã duyệt lời làm chứng",
      run: (item) =>
        adminFetch(`/api/admin/testimonies/${item.id}`, { method: "PATCH", body: { quick: true, status: "approved" } }),
    },
    {
      label: "Từ chối",
      tone: "ghost",
      done: "Đã từ chối lời làm chứng",
      run: (item) =>
        adminFetch(`/api/admin/testimonies/${item.id}`, { method: "PATCH", body: { quick: true, status: "rejected" } }),
    },
  ],
  contacts: [
    {
      label: "Đánh dấu đã đọc",
      tone: "ghost",
      done: "Đã đánh dấu đã đọc",
      run: (item) => adminFetch(`/api/admin/contact/${item.id}`, { method: "PATCH", body: { status: "read" } }),
    },
  ],
  drafts: [
    {
      label: "Đăng ngay",
      tone: "primary",
      done: "Đã đăng bài viết",
      run: (item) =>
        adminFetch(`/api/admin/news/${item.id}`, { method: "PATCH", body: { quick: true, status: "published" } }),
    },
  ],
};

const OPEN_LABEL: Record<AdminTodoKey, string> = {
  prayers: "Xem",
  testimonies: "Xem",
  contacts: "Đọc",
  grading: "Chấm bài",
  drafts: "Sửa",
};

const buttonBase =
  "inline-flex h-8 items-center rounded-full px-3 text-xs font-extrabold no-underline transition disabled:cursor-not-allowed disabled:opacity-50";
const buttonTone = {
  primary: `${buttonBase} bg-[#111827] text-white hover:bg-[#0066cc]`,
  ghost: `${buttonBase} border border-[#d7dee8] bg-white/80 text-[#344054] hover:border-[#0066cc]/50 hover:text-[#0066cc]`,
};

function CheckIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="m5 10 3 3 7-7" />
    </svg>
  );
}

export default function AdminSystemPanel({
  todos: initialTodos,
  progress,
}: {
  todos: AdminTodo[];
  progress: AdminProgressItem[];
}) {
  const router = useRouter();
  const [todos, setTodos] = useState(initialTodos);
  const [busy, setBusy] = useState<string | null>(null);
  const [syncedFrom, setSyncedFrom] = useState(initialTodos);

  // Dữ liệu mới từ server (sau router.refresh) thay cho trạng thái cục bộ.
  if (syncedFrom !== initialTodos) {
    setSyncedFrom(initialTodos);
    setTodos(initialTodos);
  }

  const open = todos.filter((todo) => todo.count === null || todo.count > 0);
  const done = todos.filter((todo) => todo.count === 0);
  const totalOpen = open.reduce((sum, todo) => sum + (todo.count ?? 0), 0);

  const runAction = async (todo: AdminTodo, item: AdminTodoItem, action: QuickAction) => {
    const key = `${todo.key}-${item.id}`;
    setBusy(key);
    try {
      await action.run(item);
      setTodos((current) =>
        current.map((entry) =>
          entry.key === todo.key
            ? {
                ...entry,
                count: entry.count === null ? null : Math.max(0, entry.count - 1),
                items: entry.items.filter((row) => row.id !== item.id),
              }
            : entry,
        ),
      );
      toast.success(action.done, { timeout: 2500 });
      router.refresh();
    } catch (error) {
      toast.danger("Chưa thực hiện được", {
        description: error instanceof Error ? error.message : "Vui lòng thử lại.",
        timeout: 4000,
      });
    } finally {
      setBusy(null);
    }
  };

  return (
    <aside className="grid content-start gap-6">
      <section className="rounded-[28px] border border-white/72 bg-white/32 p-6 shadow-[0_24px_72px_rgba(31,48,70,0.12)] backdrop-blur-2xl">
        <div className="mb-5 flex items-center gap-3 text-[#39444d]">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#fff2c9] text-[#8a6110]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path d="M9 5h10M9 12h10M9 19h10" />
              <path d="m3 5 1.5 1.5L7 4M3 12l1.5 1.5L7 11M3 19l1.5 1.5L7 18" />
            </svg>
          </span>
          <h2 className="flex-1 text-base font-extrabold">Việc cần xử lý</h2>
          {totalOpen > 0 && (
            <span className="rounded-full bg-[#111827] px-3 py-1 text-xs font-extrabold text-white">{totalOpen}</span>
          )}
        </div>

        {open.length === 0 && (
          <p className="mb-4 flex items-center gap-2 rounded-[16px] border border-white/54 bg-white/42 p-4 text-sm font-semibold leading-6 text-[#16794a]">
            <CheckIcon className="h-5 w-5 shrink-0" />
            Không có việc nào đang chờ — mọi thứ đã được xử lý.
          </p>
        )}

        <div className="grid gap-4">
          {open.map((todo) => {
            const actions = QUICK_ACTIONS[todo.key] ?? [];
            const more = (todo.count ?? 0) - todo.items.length;
            return (
              <article key={todo.key} className="rounded-[16px] border border-white/54 bg-white/42 p-4 text-[#111827]">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-extrabold">{todo.title}</h3>
                  <span className="rounded-full bg-[#111827] px-3 py-1 text-sm font-extrabold text-white">
                    {todo.count ?? "?"}
                  </span>
                </div>
                {todo.count === null && (
                  <p className="mt-2 text-sm font-semibold text-[#c43a32]">Không tải được số liệu.</p>
                )}

                {todo.items.length > 0 && (
                  <ul className="mt-3 grid gap-2">
                    {todo.items.map((item) => {
                      const rowBusy = busy === `${todo.key}-${item.id}`;
                      return (
                        <li key={item.id} className="rounded-[12px] bg-white/72 p-3 ring-1 ring-[#e4e9f1]">
                          <p className="line-clamp-2 text-sm font-bold text-[#182230]">{item.title}</p>
                          <p className="mt-0.5 text-xs font-semibold text-[#667085]">
                            {item.meta}
                            {item.createdAt && ` · ${formatVnDate(item.createdAt)}`}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {actions.map((action) => (
                              <button
                                key={action.label}
                                type="button"
                                disabled={busy !== null}
                                onClick={() => runAction(todo, item, action)}
                                className={buttonTone[action.tone]}
                              >
                                {rowBusy ? "Đang xử lý…" : action.label}
                              </button>
                            ))}
                            <Link href={item.href} className={buttonTone.ghost}>
                              {OPEN_LABEL[todo.key]}
                            </Link>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}

                <Link
                  href={todo.href}
                  className="mt-3 inline-block text-sm font-extrabold text-[#0066cc] no-underline hover:underline"
                >
                  {more > 0 ? `Xem thêm ${more} mục` : todo.action} →
                </Link>
              </article>
            );
          })}
        </div>

        {done.length > 0 && (
          <ul className="mt-4 grid gap-1.5">
            {done.map((todo) => (
              <li key={todo.key}>
                <Link
                  href={todo.href}
                  className="flex items-center gap-2 rounded-[12px] px-2 py-1.5 text-sm font-bold text-[#667085] no-underline transition hover:bg-white/50 hover:text-[#0066cc]"
                >
                  <CheckIcon className="h-4 w-4 shrink-0 text-[#16794a]" />
                  <span className="flex-1">{todo.title}</span>
                  <span className="text-xs">Đã xong</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-[24px] border border-white/72 bg-white/34 p-6 shadow-[0_20px_54px_rgba(31,48,70,0.1)] backdrop-blur-2xl">
        <h2 className="mb-5 text-base font-extrabold text-[#39444d]">Tiến độ chung</h2>
        <div className="grid gap-5">
          {progress.map((item, index) => (
            <div key={item.label}>
              <div className="mb-2 flex items-center justify-between gap-3 text-sm font-extrabold text-[#252b31]">
                <span>{item.label}</span>
                <span>{item.value === null ? "—" : `${item.value}%`}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-[#dfe7ee]">
                <div
                  className={[
                    "h-full rounded-full",
                    index % 2 ? "bg-[#6d57ff]" : "bg-[#111614]",
                  ].join(" ")}
                  style={{ width: `${item.value ?? 0}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs font-semibold text-[#6f7a84]">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </aside>
  );
}
