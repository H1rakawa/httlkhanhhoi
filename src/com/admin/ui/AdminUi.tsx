"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { SearchIcon } from "@/com/admin/pray/AdminPrayerIcons";
import { uploadAdminFile, type UploadedAsset } from "./adminClient";

export const inputClassName =
  "h-11 w-full rounded-[12px] border border-[#dfe5ee] bg-white px-3.5 text-sm font-semibold text-[#111827] outline-none transition placeholder:text-[#9aa4b2] focus:border-[#0066cc] focus:ring-2 focus:ring-[#0066cc]/15 disabled:bg-[#f2f4f7]";
export const textareaClassName =
  "min-h-28 w-full rounded-[12px] border border-[#dfe5ee] bg-white px-3.5 py-3 text-sm font-semibold leading-6 text-[#111827] outline-none transition placeholder:text-[#9aa4b2] focus:border-[#0066cc] focus:ring-2 focus:ring-[#0066cc]/15";
export const primaryButtonClassName =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#0066cc] px-6 text-sm font-extrabold text-white shadow-[0_14px_30px_rgba(0,102,204,0.24)] transition hover:bg-[#0077ee] disabled:cursor-not-allowed disabled:opacity-60";
export const secondaryButtonClassName =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[#dfe5ee] bg-white px-5 text-sm font-extrabold text-[#344054] transition hover:bg-[#f8fafc] disabled:cursor-not-allowed disabled:opacity-60";
export const dangerButtonClassName =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[#ffd5d1] bg-white px-5 text-sm font-extrabold text-[#b42318] transition hover:bg-[#fff6f5] disabled:cursor-not-allowed disabled:opacity-60";
export const smallButtonClassName =
  "inline-flex h-8 items-center justify-center rounded-full border border-[#e4e9f1] bg-white px-3 text-xs font-extrabold text-[#344054] transition hover:bg-[#f3f8ff] hover:text-[#0066cc] disabled:cursor-not-allowed disabled:opacity-50";

export function AdminPageHeader({
  crumb,
  title,
  description,
  action,
}: {
  crumb: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <div className="flex items-center gap-2 text-xs font-bold text-[#7d8798]">
          <span>Quản trị</span>
          <span>/</span>
          <span className="text-[#101828]">{crumb}</span>
        </div>
        <h1 className="mt-2 text-2xl font-extrabold tracking-[-0.05em] text-[#0f172a] md:text-3xl">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm font-bold leading-6 text-[#506070]">{description}</p>
      </div>
      {action && <div className="flex shrink-0 flex-wrap gap-3">{action}</div>}
    </header>
  );
}

export function AdminError({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-6 rounded-[16px] border border-[#ff3b30]/20 bg-[#fff1f0] px-5 py-4 text-sm font-bold text-[#b42318]">
      {children}
    </p>
  );
}

const statTone = {
  blue: "text-[#0c1322]",
  navy: "text-[#0a4a9e]",
  gold: "text-[#8a6110]",
  green: "text-[#1b8f45]",
  slate: "text-[#667085]",
};

export function AdminStatCards({
  items,
}: {
  items: Array<{ label: string; value: number | string; tone?: keyof typeof statTone; hint?: string }>;
}) {
  return (
    <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((stat) => (
        <article
          key={stat.label}
          className="min-h-[118px] rounded-[24px] border border-white/64 bg-white/50 px-6 py-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.72),0_18px_42px_rgba(31,48,70,0.08)] backdrop-blur-xl"
        >
          <p className="text-xs font-black uppercase leading-4 text-[#7f8796]">{stat.label}</p>
          <p className={`mt-2 text-4xl font-black ${statTone[stat.tone ?? "blue"]}`}>
            {typeof stat.value === "number"
              ? new Intl.NumberFormat("vi-VN").format(stat.value)
              : stat.value}
          </p>
          {stat.hint && <p className="mt-1 text-xs font-bold text-[#7f8796]">{stat.hint}</p>}
        </article>
      ))}
    </section>
  );
}

/** Thanh lọc: ô tìm kiếm + các select tuỳ ý. */
export function AdminToolbar({
  query,
  onQueryChange,
  placeholder,
  children,
}: {
  query: string;
  onQueryChange: (value: string) => void;
  placeholder: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="liquid-glass mt-6 flex flex-col gap-3 rounded-[24px] p-3 lg:flex-row">
      <label className="flex h-12 min-w-0 flex-1 items-center gap-3 rounded-[14px] bg-white/64 px-4 text-[#8a98a8] shadow-inner">
        <SearchIcon />
        <input
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder={placeholder}
          className="h-full min-w-0 flex-1 bg-transparent text-sm font-extrabold text-[#111827] outline-none placeholder:text-[#929baa]"
        />
      </label>
      {children && <div className="grid gap-3 sm:grid-cols-3 lg:flex">{children}</div>}
    </section>
  );
}

/**
 * Dropdown chọn một giá trị: menu trắng chữ đen mở ngay dưới nút (portal để không bị khung cuộn
 * hay modal cắt mất), mũi tên xoay khi mở, điều khiển được bằng bàn phím.
 * `variant="field"` dùng trong form (cao 44px, viền như ô nhập liệu).
 */
export function AdminSelect<T extends string>({
  value,
  onChange,
  options,
  label,
  variant = "toolbar",
  footerAction,
}: {
  value: T;
  onChange: (value: T) => void;
  options: ReadonlyArray<{ value: T; label: string }>;
  label: string;
  variant?: "toolbar" | "field";
  /** Mục hành động cố định ở cuối menu (vd. "+ Thêm phân loại"). */
  footerAction?: { label: string; onSelect: () => void };
}) {
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [position, setPosition] = useState({ top: 0, left: 0, width: 0 });
  const selectedIndex = Math.max(0, options.findIndex((option) => option.value === value));
  const selected = options[selectedIndex];

  const openMenu = () => {
    setActive(selectedIndex);
    setOpen(true);
  };

  const choose = (next: T) => {
    onChange(next);
    setOpen(false);
    triggerRef.current?.focus();
  };

  useLayoutEffect(() => {
    if (!open) return;
    const sync = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const width = Math.max(rect.width, menuRef.current?.offsetWidth ?? 0);
      const height = menuRef.current?.offsetHeight ?? 0;
      const below = rect.bottom + 8;
      setPosition({
        top: below + height > window.innerHeight - 8 && rect.top - 8 - height > 8 ? rect.top - 8 - height : below,
        left: Math.min(Math.max(12, rect.left), window.innerWidth - width - 12),
        width: rect.width,
      });
    };
    sync();
    window.addEventListener("resize", sync);
    window.addEventListener("scroll", sync, true);
    return () => {
      window.removeEventListener("resize", sync);
      window.removeEventListener("scroll", sync, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!menuRef.current?.contains(target) && !triggerRef.current?.contains(target)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [open]);

  useEffect(() => {
    if (open) menuRef.current?.querySelectorAll("[data-option]")[active]?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  const runFooter = () => {
    setOpen(false);
    footerAction?.onSelect();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
        event.preventDefault();
        openMenu();
      }
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
    } else if (event.key === "Tab") {
      setOpen(false);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => Math.min(options.length - (footerAction ? 0 : 1), index + 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => Math.max(0, index - 1));
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (options[active]) choose(options[active].value);
      else if (footerAction && active === options.length) runFooter();
    }
  };

  const triggerClassName =
    variant === "field"
      ? [
          "flex h-11 w-full items-center justify-between gap-3 rounded-[12px] border bg-white pl-3.5 pr-2.5 text-left text-sm font-semibold text-[#111827] outline-none transition",
          open ? "border-[#0066cc] ring-2 ring-[#0066cc]/15" : "border-[#dfe5ee] hover:border-[#b8c4d4] focus-visible:border-[#0066cc]",
        ].join(" ")
      : [
          "group flex h-12 w-full items-center justify-between gap-4 rounded-[14px] bg-white pl-4 pr-3 text-left text-sm font-extrabold text-[#111827] outline-none transition lg:min-w-[190px]",
          "shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_10px_24px_rgba(31,48,70,0.08)]",
          open ? "ring-2 ring-[#0066cc]/25" : "hover:bg-[#f8fbff] focus-visible:ring-2 focus-visible:ring-[#0066cc]/25",
        ].join(" ");

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={onKeyDown}
        className={triggerClassName}
      >
        <span className="truncate">{selected?.label ?? ""}</span>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={[
            "h-4 w-4 shrink-0 transition-transform duration-200",
            open ? "rotate-180 text-[#0066cc]" : "text-[#3f4750]",
          ].join(" ")}
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            id={listId}
            role="listbox"
            aria-label={label}
            className="fixed z-[100000] max-h-[min(320px,calc(100vh-24px))] overflow-y-auto rounded-[20px] border border-[#e8edf5] bg-white p-1.5 shadow-[0_22px_60px_rgba(15,23,42,0.18)]"
            style={{ top: position.top, left: position.left, minWidth: position.width }}
          >
            {options.map((option, index) => {
              const isSelected = option.value === value;
              return (
                <div
                  key={option.value}
                  data-option
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActive(index)}
                  onClick={() => choose(option.value)}
                  className={[
                    "flex cursor-pointer items-center justify-between gap-4 whitespace-nowrap rounded-[14px] px-3 py-2.5 text-sm font-extrabold transition-colors",
                    isSelected ? "text-[#0066cc]" : "text-[#111827]",
                    index === active ? (isSelected ? "bg-[#e8f2ff]" : "bg-[#f3f7fb]") : isSelected ? "bg-[#e8f2ff]" : "",
                  ].join(" ")}
                >
                  <span>{option.label}</span>
                  {isSelected && (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 shrink-0" aria-hidden="true">
                      <path d="m5 12 4 4L19 6" />
                    </svg>
                  )}
                </div>
              );
            })}
            {footerAction && (
              <>
                <div className="mx-2 my-1 border-t border-[#eef2f6]" role="separator" />
                <div
                  data-option
                  role="option"
                  aria-selected={false}
                  onMouseEnter={() => setActive(options.length)}
                  onClick={runFooter}
                  className={[
                    "flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-[14px] px-3 py-2.5 text-sm font-extrabold text-[#0066cc] transition-colors",
                    active === options.length ? "bg-[#f0f6ff]" : "",
                  ].join(" ")}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" className="h-4 w-4 shrink-0" aria-hidden="true">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                  {footerAction.label}
                </div>
              </>
            )}
          </div>,
          document.body,
        )}
    </>
  );
}

export function AdminPanel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <section
      className={`mt-6 overflow-hidden rounded-[24px] border border-white/64 bg-white/56 shadow-[0_18px_42px_rgba(31,48,70,0.08)] backdrop-blur-xl ${className}`}
    >
      {children}
    </section>
  );
}

export function AdminEmpty({ children }: { children: React.ReactNode }) {
  return <p className="px-6 py-12 text-center text-sm font-bold text-[#667085]">{children}</p>;
}

export function Pill({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-extrabold ${className}`}>
      {children}
    </span>
  );
}

export function AdminDrawer({
  title,
  subtitle,
  onClose,
  children,
  footer,
  wide = false,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
  wide?: boolean;
}) {
  const [closing, setClosing] = useState(false);
  const closeTimer = useRef<number | null>(null);
  // Chạy hiệu ứng trượt ra rồi mới gỡ drawer; bỏ qua hiệu ứng khi người dùng giảm chuyển động.
  const requestClose = useCallback(() => {
    if (closeTimer.current !== null) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return onClose();
    setClosing(true);
    closeTimer.current = window.setTimeout(onClose, 300);
  }, [onClose]);

  useEffect(() => () => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && !event.defaultPrevented && requestClose();
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [requestClose]);

  return createPortal(
    <div
      className={[
        "fixed inset-0 z-[100000] flex justify-end bg-[#0f172a]/30 backdrop-blur-[2px]",
        closing
          ? "animate-[fadeOutBackdrop_320ms_ease-in_forwards]"
          : "animate-[fadeInBackdrop_420ms_ease-out_both]",
      ].join(" ")}
      onClick={requestClose}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
        className={[
          "flex h-full w-full flex-col bg-[#f7f9fc] shadow-[0_0_80px_rgba(15,23,42,0.25)] will-change-transform",
          wide ? "max-w-3xl" : "max-w-xl",
          closing
            ? "animate-[slideOutRight_320ms_cubic-bezier(0.4,0,1,1)_forwards]"
            : "animate-[slideInRight_560ms_cubic-bezier(0.22,1,0.36,1)_both]",
        ].join(" ")}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#e4e9f1] px-6 py-5">
          <div className="min-w-0">
            <h2 className="text-xl font-extrabold text-[#0f172a]">{title}</h2>
            {subtitle && <p className="mt-1 text-xs font-bold text-[#667085]">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={requestClose}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#667085] hover:bg-white"
            aria-label="Đóng"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="h-5 w-5" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">{children}</div>
        {footer && (
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#e4e9f1] bg-white/70 px-6 py-4">
            {footer}
          </div>
        )}
      </aside>
    </div>,
    document.body,
  );
}

export function Field({
  label,
  hint,
  required,
  children,
  className = "",
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={`grid content-start gap-1.5 ${className}`}>
      <span className="text-xs font-extrabold uppercase tracking-wide text-[#667085]">
        {label}
        {required && <span className="text-[#d92d20]"> *</span>}
      </span>
      {children}
      {hint && <span className="text-xs font-semibold text-[#8a94a6]">{hint}</span>}
    </label>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-[14px] border border-[#e4e9f1] bg-white px-4 py-3">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 h-4 w-4 accent-[#0066cc]"
      />
      <span>
        <span className="block text-sm font-extrabold text-[#182230]">{label}</span>
        {description && <span className="block text-xs font-semibold text-[#667085]">{description}</span>}
      </span>
    </label>
  );
}

/**
 * Chọn file và tải thẳng lên Supabase Storage. Trả về asset đã ghi vào media_assets.
 * `accept` giới hạn loại file trong hộp chọn của trình duyệt.
 */
export function UploadButton({
  accept,
  relatedTable,
  label = "Tải file lên",
  onUploaded,
  disabled,
}: {
  accept: string;
  relatedTable: "resources" | "events" | "news_posts" | "testimonies" | "assignments";
  label?: string;
  onUploaded: (asset: UploadedAsset) => void;
  disabled?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setError("");
    setProgress(0);
    try {
      const asset = await uploadAdminFile(file, relatedTable, setProgress);
      onUploaded(asset);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Không tải được file.");
    } finally {
      setProgress(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="grid gap-1.5">
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(event) => onFile(event.target.files?.[0])}
      />
      <button
        type="button"
        disabled={disabled || progress !== null}
        onClick={() => inputRef.current?.click()}
        className={secondaryButtonClassName}
      >
        {progress !== null ? `Đang tải… ${progress}%` : label}
      </button>
      {error && <span className="text-xs font-bold text-[#b42318]">{error}</span>}
    </div>
  );
}

/** Ảnh bìa: dán link hoặc tải ảnh lên. */
export function ImageField({
  label,
  url,
  onChange,
  relatedTable,
  hint,
  required,
}: {
  label: string;
  url: string;
  onChange: (url: string, assetId: string | null) => void;
  relatedTable: "resources" | "events" | "news_posts" | "testimonies" | "assignments";
  hint?: string;
  required?: boolean;
}) {
  return (
    <div className="grid gap-2">
      <Field label={label} hint={hint} required={required}>
        <input
          value={url}
          onChange={(event) => onChange(event.target.value, null)}
          placeholder="https://… hoặc tải ảnh lên"
          className={inputClassName}
        />
      </Field>
      <div className="flex items-center gap-3">
        {url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="" className="h-16 w-24 rounded-[10px] border border-[#e4e9f1] object-cover" />
        )}
        <UploadButton
          accept="image/jpeg,image/png,image/webp,image/gif"
          relatedTable={relatedTable}
          label={url ? "Đổi ảnh" : "Tải ảnh lên"}
          onUploaded={(asset) => onChange(asset.publicUrl, asset.id)}
        />
        {url && (
          <button type="button" onClick={() => onChange("", null)} className={smallButtonClassName}>
            Bỏ ảnh
          </button>
        )}
      </div>
    </div>
  );
}

/** Nút xoá hai bước, tránh bấm nhầm. */
export function ConfirmDeleteButton({
  onConfirm,
  busy,
  label = "Xoá",
  confirmLabel = "Bấm lần nữa để xoá vĩnh viễn",
}: {
  onConfirm: () => void;
  busy?: boolean;
  label?: string;
  confirmLabel?: string;
}) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const timer = window.setTimeout(() => setArmed(false), 4000);
    return () => window.clearTimeout(timer);
  }, [armed]);

  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => (armed ? onConfirm() : setArmed(true))}
      className={armed ? `${dangerButtonClassName} !bg-[#d92d20] !text-white` : dangerButtonClassName}
    >
      {armed ? confirmLabel : label}
    </button>
  );
}

/** Hộp xác nhận trước khi thực hiện thao tác (đổi vai trò, khoá, xoá…). */
export function AdminConfirmDialog({
  title,
  children,
  confirmLabel,
  tone = "primary",
  busy = false,
  onConfirm,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  confirmLabel: string;
  tone?: "primary" | "danger";
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const confirmRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    confirmRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [busy, onClose]);

  return createPortal(
    <div
      className="fixed inset-0 z-[100001] flex items-center justify-center bg-[#0f172a]/30 px-4 backdrop-blur-[2px] animate-[fadeInBackdrop_360ms_ease-out_both]"
      onClick={() => !busy && onClose()}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="admin-confirm-title"
        onClick={(event) => event.stopPropagation()}
        className="animate-[popIn_460ms_cubic-bezier(0.22,1,0.36,1)_both] w-full max-w-md rounded-[24px] border border-white/80 bg-white p-6 shadow-[0_34px_100px_rgba(15,23,42,0.28)]"
      >
        <h2 id="admin-confirm-title" className="text-lg font-extrabold text-[#0f172a]">
          {title}
        </h2>
        <div className="mt-3 text-sm font-semibold leading-6 text-[#475467]">{children}</div>
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={onClose} disabled={busy} className={secondaryButtonClassName}>
            Huỷ
          </button>
          <button
            ref={confirmRef}
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className={
              tone === "danger"
                ? "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#d92d20] px-6 text-sm font-extrabold text-white shadow-[0_14px_30px_rgba(217,45,32,0.24)] transition hover:bg-[#b42318] disabled:cursor-not-allowed disabled:opacity-60"
                : primaryButtonClassName
            }
          >
            {busy ? "Đang xử lý…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
