"use client";

import { useState, useRef } from "react";
import { Menu, Bell, ChevronRight, LogOut, Sun, Moon, CheckCheck, Loader2 } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { getAuthUser, clearAuthUser } from "@/app/lib/auth";
import { useTheme } from "@/app/components/providers/ThemeProvider";
import { useNotifications } from "@/app/lib/useNotifications";
import { NotificationDto } from "@/app/lib/types";
import { formatDate } from "@/app/lib/utils";

const LABELS: Record<string, string> = {
  dashboard:          "لوحة التحكم",
  home:               "الرئيسية",
  users:              "المساهمين",
  projects:           "كارت الوصف",
  "shareholder-units":"مساهمين المشاريع",
  contracts:          "عقود الملكية",
  finance:            "الماليه",
  expenses:           "المصاريف",
  audits:             "الجرد",
  analysis:           "التحليلات",
  reports:            "التقارير",
  edit:               "تعديل",
};

export default function TopBar({ onMenuClick }: { onMenuClick: () => void }) {
  const user      = getAuthUser();
  const pathname  = usePathname();
  const router    = useRouter();
  const { isDark, toggle } = useTheme();
  const [menuOpen,  setMenuOpen]  = useState(false);
  const bellRef = useRef<HTMLDivElement>(null);

  const {
    notifications, unreadCount, loading,
    open: notifOpen, setOpen: setNotifOpen,
    handleOpen: handleBellOpen, markRead, markAllRead,
  } = useNotifications();

  const segments = pathname.split("/").filter(Boolean);
  const crumbs   = segments
    .map((s) => LABELS[s] ?? (s.match(/^\d+$/) ? `#${s}` : null))
    .filter(Boolean) as string[];

  function logout() { clearAuthUser(); router.push("/login"); }

  // فتح الـ dropdown فقط — مش بيعلّم مقروء لحد ما يضغط
  function handleBellClick() {
    if (notifOpen) {
      setNotifOpen(false);
    } else {
      handleBellOpen();
    }
  }

  // ضغط على إشعار → يتعلم مقروء فوراً (الخلفية تطفى)
  function handleNotifClick(n: NotificationDto) {
    if (!n.isRead) markRead(n.id);
    if (n.relatedUrl) { router.push(n.relatedUrl); setNotifOpen(false); }
  }

  const iconBtn = {
    background: "transparent",
    color: "var(--muted)",
  } as React.CSSProperties;

  return (
    <header
      className="h-14 shrink-0 sticky top-0 z-20 flex items-center px-4 gap-3 no-print transition-colors duration-200"
      style={{
        background:          "var(--topbar-bg)",
        backdropFilter:      "blur(16px)",
        WebkitBackdropFilter:"blur(16px)",
        borderBottom:        "1px solid var(--card-border)",
        boxShadow:           "0 1px 3px rgba(0,0,0,.04)",
      }}
    >
      {/* Mobile burger */}
      <button
        onClick={onMenuClick}
        className="lg:hidden w-8 h-8 rounded-xl flex items-center justify-center hover:opacity-80 transition-opacity"
        style={iconBtn}
      >
        <Menu className="w-[18px] h-[18px]" />
      </button>

      {/* Breadcrumb */}
      <nav className="hidden sm:flex items-center gap-1.5 flex-1 min-w-0">
        {crumbs.length === 0 ? (
          <span className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>لوحة التحكم</span>
        ) : crumbs.map((c, i) => (
          <span key={i} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight className="w-3 h-3 rotate-180 shrink-0" style={{ color: "var(--muted)" }} />}
            <span className="text-sm" style={{
              color:      i === crumbs.length - 1 ? "var(--foreground)" : "var(--muted)",
              fontWeight: i === crumbs.length - 1 ? 600 : 400,
            }}>{c}</span>
          </span>
        ))}
      </nav>

      <span className="sm:hidden flex-1 text-sm font-semibold truncate" style={{ color: "var(--foreground)" }}>
        {crumbs[crumbs.length - 1] ?? "الرئيسية"}
      </span>

      {/* Right actions */}
      <div className="flex items-center gap-1 shrink-0">

        {/* Dark / Light */}
        <button onClick={toggle} title={isDark ? "الوضع الفاتح" : "الوضع الداكن"}
          className="w-8 h-8 rounded-xl flex items-center justify-center transition-all"
          style={iconBtn}
          onMouseEnter={e => { e.currentTarget.style.background = "rgba(99,102,241,0.1)"; e.currentTarget.style.color = "#6366f1"; }}
          onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "var(--muted)"; }}>
          {isDark ? <Sun className="w-[15px] h-[15px]" /> : <Moon className="w-[15px] h-[15px]" />}
        </button>

        {/* ══ Bell ══ */}
        <div ref={bellRef} className="relative">
          <button
            onClick={handleBellClick}
            className="relative w-8 h-8 rounded-xl flex items-center justify-center transition-all"
            style={iconBtn}
            onMouseEnter={e => e.currentTarget.style.background = "rgba(128,128,128,0.1)"}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
          >
            <Bell className="w-[15px] h-[15px]" />
            {/* نقطة حمرا بس لو في إشعارات جديدة */}
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500"
                style={{ border: "1.5px solid var(--topbar-bg)" }} />
            )}
          </button>

          {/* ══ Dropdown ══ */}
          {notifOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setNotifOpen(false)} />
              <div
                className="absolute left-0 top-full mt-2 w-80 z-50 rounded-2xl overflow-hidden flex flex-col"
                style={{
                  background: "var(--card)",
                  border:     "1px solid var(--card-border)",
                  boxShadow:  isDark ? "0 8px 40px rgba(0,0,0,.4)" : "0 8px 40px rgba(0,0,0,.12)",
                  animation:  "ddIn .15s ease",
                  maxHeight:  "440px",
                }}
              >
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-3 shrink-0"
                  style={{ borderBottom: "1px solid var(--card-border)", background: "rgba(99,102,241,.05)" }}>
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4" style={{ color: "#6366f1" }} />
                    <span className="text-sm font-bold" style={{ color: "var(--foreground)" }}>الإشعارات</span>
                  </div>
                  {notifications.some(n => !n.isRead) && (
                    <button onClick={markAllRead}
                      className="flex items-center gap-1 text-[11px] font-medium px-2 py-1 rounded-lg transition-all"
                      style={{ color: "#6366f1" }}
                      onMouseEnter={e => e.currentTarget.style.background = "rgba(99,102,241,.1)"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                      <CheckCheck className="w-3 h-3" /> تعليم الكل مقروء
                    </button>
                  )}
                </div>

                {/* List */}
                <div className="overflow-y-auto flex-1">
                  {loading ? (
                    <div className="flex items-center justify-center py-10">
                      <Loader2 className="w-5 h-5 animate-spin" style={{ color: "var(--muted)" }} />
                    </div>
                  ) : notifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-10 gap-2">
                      <Bell className="w-8 h-8 opacity-20" style={{ color: "var(--muted)" }} />
                      <p className="text-sm" style={{ color: "var(--muted)" }}>لا توجد إشعارات</p>
                    </div>
                  ) : notifications.map(n => (
                    <div
                      key={n.id}
                      onClick={() => handleNotifClick(n)}
                      className="flex items-start gap-3 px-4 py-3 cursor-pointer transition-all"
                      style={{
                        borderBottom: "1px solid var(--card-border)",
                        background:   n.isRead ? "transparent" : "rgba(99,102,241,.07)",
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = n.isRead ? "rgba(128,128,128,.05)" : "rgba(99,102,241,.12)"}
                      onMouseLeave={e => e.currentTarget.style.background = n.isRead ? "transparent" : "rgba(99,102,241,.07)"}
                    >
                      {/* Dot */}
                      <div className="mt-1.5 shrink-0">
                        {n.isRead
                          ? <div className="w-2 h-2 rounded-full" style={{ background: "rgba(128,128,128,.3)" }} />
                          : <div className="w-2 h-2 rounded-full" style={{ background: "#6366f1", boxShadow: "0 0 0 3px rgba(99,102,241,.2)" }} />
                        }
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs leading-snug ${n.isRead ? "" : "font-bold"}`}
                          style={{ color: "var(--foreground)" }}>
                          {n.title}
                        </p>
                        {n.body && (
                          <p className="text-[11px] mt-0.5 leading-relaxed"
                            style={{ color: n.isRead ? "var(--muted)" : "var(--foreground)", opacity: n.isRead ? 0.7 : 1 }}>
                            {n.body}
                          </p>
                        )}
                        <p className="text-[10px] mt-1" style={{ color: "var(--muted)" }}>
                          {formatDate(n.createdAt)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Divider */}
        <div className="w-px h-5 mx-1" style={{ background: "var(--card-border)" }} />

        {/* Avatar + dropdown */}
        <div className="relative">
          <button
            onClick={() => setMenuOpen(v => !v)}
            className="flex items-center gap-2 px-2 py-1.5 rounded-xl transition-all"
            onMouseEnter={e => e.currentTarget.style.background = "rgba(128,128,128,0.1)"}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
          >
            <span className="hidden sm:block text-sm font-medium max-w-[120px] truncate"
              style={{ color: "var(--foreground)" }}>{user?.name}</span>
            <div className="w-7 h-7 rounded-xl flex items-center justify-center text-white text-[11px] font-bold shrink-0"
              style={{ background: "linear-gradient(135deg,#6366f1,#7c3aed)", boxShadow: "0 2px 8px rgba(99,102,241,.35)" }}>
              {user?.name?.[0] ?? "U"}
            </div>
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
              <div className="absolute left-0 top-full mt-2 w-52 z-50 rounded-xl overflow-hidden"
                style={{
                  background: "var(--card)", border: "1px solid var(--card-border)",
                  boxShadow: isDark ? "0 8px 40px rgba(0,0,0,.4)" : "0 8px 40px rgba(0,0,0,.12)",
                  animation: "ddIn .15s ease",
                }}>
                <div className="px-4 py-3 flex items-center gap-3"
                  style={{ borderBottom: "1px solid var(--card-border)", background: "rgba(99,102,241,0.06)" }}>
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-sm font-bold shrink-0"
                    style={{ background: "linear-gradient(135deg,#6366f1,#7c3aed)" }}>
                    {user?.name?.[0] ?? "?"}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold truncate" style={{ color: "var(--foreground)" }}>{user?.name}</p>
                    <p className="text-[11px]" style={{ color: "var(--muted)" }}>
                      {user?.role === "admin" ? "مدير النظام" : "مساهم"}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => { setMenuOpen(false); logout(); }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-[13px] font-medium transition-colors text-red-500"
                  style={{ borderTop: "1px solid var(--card-border)" }}
                  onMouseEnter={e => e.currentTarget.style.background = "rgba(239,68,68,0.08)"}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                >
                  <LogOut className="w-4 h-4" /> تسجيل الخروج
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <style>{`
        @keyframes ddIn {
          from { opacity:0; transform:translateY(-4px) }
          to   { opacity:1; transform:translateY(0) }
        }
      `}</style>
    </header>
  );
}
