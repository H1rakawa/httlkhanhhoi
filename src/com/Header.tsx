"use client";

import Image from "next/image";
import NextLink from "next/link";
import { useEffect, useRef, useState } from "react";
import HeaderAccountMenu from "@/com/auth/HeaderAccountMenu";
import { navItems, type NavItem } from "@/com/shared/data";

export type HeaderNotice = {
  title: string;
  href: string;
};

function isItemActive(item: NavItem, activePath: string) {
  if (activePath === "/") return false;
  const hrefs = item.children?.map((child) => child.href) ?? [item.href];
  return hrefs.some((href) => href.split("#")[0] === activePath);
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={["h-3.5 w-3.5 transition-transform duration-200", open ? "rotate-180" : ""].join(" ")}
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

/** Mục navbar có menu con: mở khi rê chuột hoặc bấm, menu trắng neo dưới mục. */
function NavDropdown({ item, activePath }: { item: NavItem; activePath: string }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const closeTimer = useRef<number | null>(null);
  const active = isItemActive(item, activePath);

  const cancelClose = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };
  const scheduleClose = () => {
    cancelClose();
    closeTimer.current = window.setTimeout(() => setOpen(false), 150);
  };

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => cancelClose, []);

  return (
    <div
      ref={rootRef}
      className="relative"
      onMouseEnter={() => {
        cancelClose();
        setOpen(true);
      }}
      onMouseLeave={scheduleClose}
    >
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={[
          "flex items-center gap-1 border-b pb-1 text-sm font-medium transition-colors",
          active || open ? "text-white" : "text-white/72 hover:text-white",
          active ? "border-white" : "border-transparent",
        ].join(" ")}
      >
        {item.label}
        <Chevron open={open} />
      </button>

      {open && (
        <div className="absolute left-1/2 top-full z-50 -translate-x-1/2 pt-3">
          <div
            role="menu"
            aria-label={item.label}
            className="grid min-w-[200px] gap-0.5 rounded-[18px] border border-[#e8edf5] bg-white p-1.5 shadow-[0_22px_60px_rgba(15,23,42,0.28)]"
          >
            {item.children?.map((child) => {
              const current = child.href === activePath;
              return (
                <NextLink
                  key={child.href}
                  href={child.href}
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  className={[
                    "flex items-center justify-between gap-4 rounded-[12px] px-3 py-2.5 text-sm font-semibold no-underline transition-colors",
                    current ? "bg-[#e8f2ff] text-[#0066cc]" : "text-[#111827] hover:bg-[#f3f7fb]",
                  ].join(" ")}
                >
                  {child.label}
                  {current && (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                      <path d="m5 12 4 4L19 6" />
                    </svg>
                  )}
                </NextLink>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

type HeaderProps = {
  activePath?: string;
  /** Thông báo chạy trên cùng (bài "Thông báo" mới nhất); không có thì ẩn. */
  notice?: HeaderNotice | null;
};

export default function Header({
  activePath = "/",
  notice = null,
}: HeaderProps) {
  const showNotice = Boolean(notice);
  const [isNoticeVisible, setIsNoticeVisible] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    if (!showNotice) return;

    lastScrollY.current = window.scrollY;

    const syncNoticeVisibility = () => {
      const currentScrollY = window.scrollY;
      const previousScrollY = lastScrollY.current;

      if (Math.abs(currentScrollY - previousScrollY) > 6) {
        setIsNoticeVisible(
          currentScrollY < previousScrollY || currentScrollY < 12,
        );
        lastScrollY.current = currentScrollY;
      }
    };

    const intervalId = window.setInterval(syncNoticeVisibility, 120);

    window.addEventListener("scroll", syncNoticeVisibility, { passive: true });
    window.addEventListener("wheel", syncNoticeVisibility, { passive: true });
    window.addEventListener("touchmove", syncNoticeVisibility, {
      passive: true,
    });

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("scroll", syncNoticeVisibility);
      window.removeEventListener("wheel", syncNoticeVisibility);
      window.removeEventListener("touchmove", syncNoticeVisibility);
    };
  }, [showNotice]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-black/92 text-white backdrop-blur-xl">
      {showNotice && (
        <div
          className={[
            "overflow-hidden border-b border-white/10 bg-[#111113] transition-[max-height,opacity,transform] duration-300 ease-out",
            isNoticeVisible
              ? "max-h-10 opacity-100 translate-y-0"
              : "max-h-0 -translate-y-2 opacity-0",
          ].join(" ")}
        >
          <div className="mx-auto flex min-h-9 max-w-7xl flex-col items-center justify-center gap-1 px-5 py-2 text-center text-xs text-white/76 md:flex-row">
            <span className="line-clamp-1">Thông báo mới nhất: {notice?.title}</span>
            <NextLink
              href={notice?.href ?? "/news"}
              className="text-[#2997ff] no-underline hover:text-[#6bb6ff]"
            >
              Xem chi tiết
            </NextLink>
          </div>
        </div>
      )}

      <nav className="mx-auto flex h-14 max-w-7xl items-center justify-between px-5">
        <NextLink
          href="/"
          className="flex items-center no-underline"
          aria-label="HTTL. Khánh Hội trang chủ"
        >
          <Image
            src="/logo.png"
            alt="Hội Thánh Tin Lành Khánh Hội"
            width={355}
            height={101}
            priority
            className="h-9 w-auto brightness-0 invert"
          />
        </NextLink>

        <div className="hidden items-center gap-6 lg:flex xl:gap-8">
          {navItems.map((item) => {
            if (item.children) {
              return <NavDropdown key={item.label} item={item} activePath={activePath} />;
            }
            const isActive = isItemActive(item, activePath);

            return (
              <NextLink
                key={item.href}
                href={item.href}
                className={[
                  "border-b pb-1 text-sm font-medium no-underline transition-colors",
                  isActive
                    ? "border-white text-white"
                    : "border-transparent text-white/72 hover:text-white",
                ].join(" ")}
              >
                {item.label}
              </NextLink>
            );
          })}
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden lg:block">
            <HeaderAccountMenu />
          </div>
          <button
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 focus:outline-none lg:hidden"
            aria-expanded={isMobileMenuOpen}
            aria-label="Menu"
          >
            {isMobileMenuOpen ? (
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            ) : (
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Menu Panel */}
      <div
        className={[
          "overflow-hidden border-t border-white/10 bg-black/95 backdrop-blur-xl transition-[max-height,opacity] duration-300 ease-out lg:hidden",
          isMobileMenuOpen ? "max-h-160 opacity-100" : "max-h-0 opacity-0",
        ].join(" ")}
      >
        <div className="flex flex-col gap-1 px-5 py-4">
          {navItems.map((item) => {
            if (item.children) {
              return (
                <div key={item.label} className="border-b border-white/5 py-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/45">{item.label}</p>
                  <div className="mt-1 grid">
                    {item.children.map((child) => (
                      <NextLink
                        key={child.href}
                        href={child.href}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={[
                          "block py-2 pl-3 text-base font-medium no-underline transition-colors",
                          child.href === activePath ? "text-white" : "text-white/72 hover:text-white",
                        ].join(" ")}
                      >
                        {child.label}
                      </NextLink>
                    ))}
                  </div>
                </div>
              );
            }
            const isActive = isItemActive(item, activePath);

            return (
              <NextLink
                key={item.href}
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={[
                  "block py-3 text-base font-medium no-underline transition-colors border-b border-white/5 last:border-0",
                  isActive ? "text-white" : "text-white/72 hover:text-white",
                ].join(" ")}
              >
                {item.label}
              </NextLink>
            );
          })}
          <div className="mt-3 border-t border-white/10 pt-4">
            <HeaderAccountMenu />
          </div>
        </div>
      </div>
    </header>
  );
}
