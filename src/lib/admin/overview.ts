import { supabaseCountedRequest } from "@/lib/admin/contact";
import { supabaseDataRequest } from "@/lib/supabase/auth";

export type AdminStatValues = {
  totalMembers: number | null;
  assignments: number | null;
  libraryResources: number | null;
  upcomingEvents: number | null;
};

export type AdminTodoKey = "prayers" | "testimonies" | "contacts" | "grading" | "drafts";

/** Một mục cụ thể đang chờ xử lý (tối đa vài mục mới nhất mỗi nhóm). */
export type AdminTodoItem = {
  id: number;
  title: string;
  meta: string;
  createdAt: string;
  href: string;
};

export type AdminTodo = {
  key: AdminTodoKey;
  title: string;
  count: number | null;
  href: string;
  action: string;
  items: AdminTodoItem[];
};

export type AdminProgressItem = {
  label: string;
  detail: string;
  /** null = chưa có dữ liệu để tính. */
  value: number | null;
};

export type AdminActivityTone = "green" | "slate" | "violet" | "blue" | "gold";

export type AdminActivity = {
  id: string;
  name: string;
  body: string;
  createdAt: string;
  status: string;
  tone: AdminActivityTone;
  avatarUrl: string | null;
  href: string | null;
};

export type AdminOverview = {
  stats: AdminStatValues;
  todos: AdminTodo[];
  progress: AdminProgressItem[];
  activities: AdminActivity[];
};

type Person = { name: string | null; email?: string | null; avatar_url: string | null } | null;

const personName = (person: Person, fallback = "Thành viên") =>
  person?.name || person?.email?.split("@")[0] || fallback;

async function count(path: string, accessToken: string) {
  try {
    const separator = path.includes("?") ? "&" : "?";
    const { total } = await supabaseCountedRequest<unknown[]>(
      `${path}${separator}limit=1`,
      accessToken,
    );
    return total;
  } catch {
    return null;
  }
}

const TODO_PREVIEW = 3;

/** Đếm tổng và lấy vài dòng mới nhất trong một lần gọi. */
async function pending<T>(path: string, accessToken: string) {
  try {
    const { data, total } = await supabaseCountedRequest<T[]>(`${path}&limit=${TODO_PREVIEW}`, accessToken);
    return { count: total, rows: Array.isArray(data) ? data : [] };
  } catch {
    return { count: null, rows: [] as T[] };
  }
}

const clip = (value: string | null | undefined, max = 70) => {
  const text = (value ?? "").replace(/\s+/g, " ").trim();
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
};

async function getTodos(accessToken: string): Promise<AdminTodo[]> {
  const [prayers, testimonies, contacts, grading, drafts] = await Promise.all([
    pending<{ id: number; title: string; is_anonymous: boolean | null; created_at: string; author: Person }>(
      "prayer_requests?select=id,title,is_anonymous,created_at,author:user_id(name,email,avatar_url)&status=eq.pending&order=created_at.desc",
      accessToken,
    ),
    pending<{ id: number; name: string; quote: string; created_at: string }>(
      "testimonies?select=id,name,quote,created_at&status=eq.pending&order=created_at.desc",
      accessToken,
    ),
    pending<{ id: number; name: string; message: string; created_at: string }>(
      "contact_messages?select=id,name,message,created_at&status=eq.new&order=created_at.desc",
      accessToken,
    ),
    pending<{ id: number; assignment_id: number; submitted_at: string | null; student: Person; assignment: { title: string } | null }>(
      "submissions?select=id,assignment_id,submitted_at,student:user_id(name,email,avatar_url),assignment:assignment_id(title)&status=eq.submitted&order=submitted_at.desc",
      accessToken,
    ),
    pending<{ id: number; title: string; category: string | null; updated_at: string | null; created_at: string }>(
      "news_posts?select=id,title,category,updated_at,created_at&status=eq.draft&order=updated_at.desc",
      accessToken,
    ),
  ]);

  return [
    {
      key: "prayers",
      title: "Lời cầu thay chờ duyệt",
      count: prayers.count,
      href: "/admin/pray",
      action: "Mở trang cầu thay",
      items: prayers.rows.map((row) => ({
        id: row.id,
        title: clip(row.title),
        meta: row.is_anonymous ? "Ẩn danh" : personName(row.author),
        createdAt: row.created_at,
        href: "/admin/pray",
      })),
    },
    {
      key: "testimonies",
      title: "Lời làm chứng chờ duyệt",
      count: testimonies.count,
      href: "/admin/preachout",
      action: "Mở trang làm chứng",
      items: testimonies.rows.map((row) => ({
        id: row.id,
        title: clip(row.quote),
        meta: row.name || "Thành viên",
        createdAt: row.created_at,
        href: "/admin/preachout",
      })),
    },
    {
      key: "contacts",
      title: "Lời nhắn liên hệ mới",
      count: contacts.count,
      href: "/admin/contact",
      action: "Mở hộp thư",
      items: contacts.rows.map((row) => ({
        id: row.id,
        title: clip(row.message),
        meta: row.name || "Khách",
        createdAt: row.created_at,
        href: "/admin/contact",
      })),
    },
    {
      key: "grading",
      title: "Bài nộp chờ chấm",
      count: grading.count,
      href: "/admin/assignment",
      action: "Xem bài tập",
      items: grading.rows.map((row) => ({
        id: row.id,
        title: row.assignment?.title ?? "Bài tập",
        meta: personName(row.student),
        createdAt: row.submitted_at ?? "",
        href: `/admin/assignment/${row.assignment_id}`,
      })),
    },
    {
      key: "drafts",
      title: "Bài viết còn nháp",
      count: drafts.count,
      href: "/admin/news",
      action: "Mở tin tức",
      items: drafts.rows.map((row) => ({
        id: row.id,
        title: clip(row.title),
        meta: row.category ?? "Tin tức",
        createdAt: row.updated_at ?? row.created_at,
        href: "/admin/news",
      })),
    },
  ];
}

async function list<T>(path: string, accessToken: string) {
  try {
    return await supabaseDataRequest<T[]>(path, accessToken);
  } catch {
    return [] as T[];
  }
}

const ACTION_LABELS: Record<string, string> = {
  approve: "đã duyệt",
  reject: "đã từ chối",
  delete: "đã xóa",
  update: "đã cập nhật",
  create: "đã tạo",
  publish: "đã đăng",
  grade: "đã chấm",
  change_role: "đã đổi vai trò",
  block: "đã khoá tài khoản",
  cancel: "đã huỷ",
  restore: "đã khôi phục",
  unblock: "đã mở khoá tài khoản",
};

const TABLE_LABELS: Record<string, { label: string; href: string | null }> = {
  prayer_requests: { label: "lời cầu thay", href: "/admin/pray" },
  assignments: { label: "bài tập", href: "/admin/assignment" },
  profiles: { label: "thành viên", href: "/admin/member" },
  contact_messages: { label: "lời nhắn liên hệ", href: "/admin/contact" },
  events: { label: "sự kiện", href: "/admin/events" },
  event_registrations: { label: "đăng ký sự kiện", href: "/admin/events" },
  event_types: { label: "phân loại sự kiện", href: "/admin/events" },
  resources: { label: "tài liệu", href: "/admin/library" },
  news_posts: { label: "bài viết", href: "/admin/news" },
  testimonies: { label: "lời làm chứng", href: "/admin/preachout" },
  submissions: { label: "bài nộp", href: "/admin/assignment" },
};

async function getRecentActivities(accessToken: string): Promise<AdminActivity[]> {
  const limit = 6;
  const [members, submissions, prayers, registrations, contacts, logs] = await Promise.all([
    list<{ id: string; name: string; email: string; avatar_url: string | null; created_at: string }>(
      `profiles?select=id,name,email,avatar_url,created_at&order=created_at.desc&limit=${limit}`,
      accessToken,
    ),
    list<{
      id: number;
      assignment_id: number;
      submitted_at: string;
      student: Person;
      assignment: { title: string } | null;
    }>(
      `submissions?select=id,assignment_id,submitted_at,student:user_id(name,email,avatar_url),assignment:assignment_id(title)&submitted_at=not.is.null&order=submitted_at.desc&limit=${limit}`,
      accessToken,
    ),
    list<{ id: number; title: string; created_at: string; author: Person }>(
      `prayer_requests?select=id,title,created_at,author:user_id(name,email,avatar_url)&order=created_at.desc&limit=${limit}`,
      accessToken,
    ),
    list<{
      id: number;
      full_name: string;
      created_at: string;
      event: { title: string } | null;
      person: Person;
    }>(
      `event_registrations?select=id,full_name,created_at,event:event_id(title),person:user_id(name,email,avatar_url)&order=created_at.desc&limit=${limit}`,
      accessToken,
    ),
    list<{ id: number; name: string; created_at: string }>(
      `contact_messages?select=id,name,created_at&order=created_at.desc&limit=${limit}`,
      accessToken,
    ),
    list<{
      id: number;
      action: string;
      target_table: string | null;
      metadata: { title?: string } | null;
      created_at: string;
      actor: Person;
    }>(
      `activity_logs?select=id,action,target_table,metadata,created_at,actor:actor_id(name,email,avatar_url)&order=created_at.desc&limit=${limit}`,
      accessToken,
    ),
  ]);

  const activities: AdminActivity[] = [
    ...members.map((row) => ({
      id: `member-${row.id}`,
      name: personName(row),
      body: "đã tham gia cộng đồng",
      createdAt: row.created_at,
      status: "Thành viên mới",
      tone: "slate" as const,
      avatarUrl: row.avatar_url,
      href: "/admin/member",
    })),
    ...submissions.map((row) => ({
      id: `submission-${row.id}`,
      name: personName(row.student),
      body: `đã nộp bài tập "${row.assignment?.title ?? "Bài tập"}"`,
      createdAt: row.submitted_at,
      status: "Đã nộp",
      tone: "green" as const,
      avatarUrl: row.student?.avatar_url ?? null,
      href: `/admin/assignment/${row.assignment_id}`,
    })),
    ...prayers.map((row) => ({
      id: `prayer-${row.id}`,
      name: personName(row.author),
      body: `đã gửi lời cầu thay "${row.title}"`,
      createdAt: row.created_at,
      status: "Cầu thay",
      tone: "violet" as const,
      avatarUrl: row.author?.avatar_url ?? null,
      href: "/admin/pray",
    })),
    ...registrations.map((row) => ({
      id: `registration-${row.id}`,
      name: row.full_name || personName(row.person, "Khách"),
      body: `đã đăng ký sự kiện "${row.event?.title ?? "Sự kiện"}"`,
      createdAt: row.created_at,
      status: "Đăng ký",
      tone: "blue" as const,
      avatarUrl: row.person?.avatar_url ?? null,
      href: "/admin/events",
    })),
    ...contacts.map((row) => ({
      id: `contact-${row.id}`,
      name: row.name || "Khách",
      body: "đã gửi lời nhắn liên hệ",
      createdAt: row.created_at,
      status: "Liên hệ",
      tone: "gold" as const,
      avatarUrl: null,
      href: "/admin/contact",
    })),
    ...logs.map((row) => {
      const target = TABLE_LABELS[row.target_table ?? ""];
      const title = row.metadata?.title ? ` "${row.metadata.title}"` : "";
      return {
        id: `log-${row.id}`,
        name: personName(row.actor, "Quản trị viên"),
        body: `${ACTION_LABELS[row.action] ?? row.action} ${target?.label ?? row.target_table ?? ""}${title}`.trim(),
        createdAt: row.created_at,
        status: "Quản trị",
        tone: "slate" as const,
        avatarUrl: row.actor?.avatar_url ?? null,
        href: target?.href ?? null,
      };
    }),
  ];

  return activities
    .filter((activity) => activity.createdAt)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 8);
}

async function getProgress(accessToken: string): Promise<AdminProgressItem[]> {
  const nowIso = new Date().toISOString();
  const [graded, submitted, upcoming] = await Promise.all([
    count("submissions?select=id&status=eq.graded", accessToken),
    count("submissions?select=id&status=eq.submitted", accessToken),
    list<{ capacity: number | null; event_registrations: Array<{ attendees: number | null; status: string | null }> }>(
      `events?select=capacity,event_registrations(attendees,status)&event_time=gte.${encodeURIComponent(nowIso)}&status=neq.cancelled&capacity=not.is.null`,
      accessToken,
    ),
  ]);

  const handedIn = (graded ?? 0) + (submitted ?? 0);
  const capacity = upcoming.reduce((sum, event) => sum + (event.capacity ?? 0), 0);
  const registered = upcoming.reduce(
    (sum, event) =>
      sum +
      event.event_registrations
        .filter((registration) => registration.status !== "cancelled")
        .reduce((total, registration) => total + (registration.attendees ?? 1), 0),
    0,
  );

  return [
    {
      label: "Bài nộp đã chấm",
      detail: handedIn ? `${graded ?? 0}/${handedIn} bài` : "Chưa có bài nộp",
      value: handedIn ? Math.round(((graded ?? 0) / handedIn) * 100) : null,
    },
    {
      label: "Chỗ đã đăng ký (sự kiện sắp tới)",
      detail: capacity ? `${registered}/${capacity} chỗ` : "Chưa có sự kiện giới hạn chỗ",
      value: capacity ? Math.min(100, Math.round((registered / capacity) * 100)) : null,
    },
  ];
}

export async function getAdminOverview(accessToken: string): Promise<AdminOverview> {
  const nowIso = encodeURIComponent(new Date().toISOString());
  const [
    totalMembers,
    assignments,
    libraryResources,
    upcomingEvents,
    todos,
    progress,
    activities,
  ] = await Promise.all([
    count("profiles?select=id&status=eq.active", accessToken),
    count("assignments?select=id", accessToken),
    count("resources?select=id&is_published=is.true", accessToken),
    count(`events?select=id&event_time=gte.${nowIso}&status=neq.cancelled`, accessToken),
    getTodos(accessToken),
    getProgress(accessToken),
    getRecentActivities(accessToken),
  ]);

  return {
    stats: { totalMembers, assignments, libraryResources, upcomingEvents },
    todos,
    progress,
    activities,
  };
}
