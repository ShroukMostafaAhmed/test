"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Users, Building2, RefreshCw, AlertCircle,
  ChevronDown, ChevronUp, Printer, TrendingDown, Wallet, CreditCard,
  Home, FileText, BarChart3, BookOpen, ArrowDownCircle, ArrowUpCircle,
} from "lucide-react";
import DashboardShell from "@/app/components/layout/DashboardShell";
import PageHeader from "@/app/components/ui/PageHeader";
import { Skeleton } from "@/app/components/ui/Skeleton";
import { api } from "@/app/lib/api";
import { useShareholders, useUnits } from "@/app/lib/hooks";
import {
  ShareholderComprehensiveReportDto,
  ProjectComprehensiveReportDto,
  FinanceType,
} from "@/app/lib/types";
import { formatCurrency, formatDate } from "@/app/lib/utils";

function cStyle(): React.CSSProperties {
  return { background: "var(--card)", border: "1px solid var(--card-border)" };
}
function iStyle(): React.CSSProperties {
  return { background: "var(--input-bg)", borderColor: "var(--input-border)", color: "var(--foreground)" };
}

type ReportMode = "shareholders" | "projects";

/* helpers */
function auditIsClosed(a: { isClosed?: boolean; status?: number }): boolean {
  return a.isClosed !== undefined ? a.isClosed : a.status === 1;
}
function auditTotalExpenses(a: { totalAuditExpenses?: number; totalExpenses?: number }): number {
  return a.totalAuditExpenses ?? a.totalExpenses ?? 0;
}
function auditKey(a: { id?: number; auditId?: number }): number {
  return a.id ?? a.auditId ?? 0;
}
function auditLabel(a: { name?: string; auditName?: string }): string {
  return a.name ?? a.auditName ?? "—";
}
function auditBreakdown(a: {
  shareholderShares?: { shareholderId: number; shareholderName?: string | null; sharePercentage: number; shareAmount: number; paidAmount?: number; remainingDebt?: number }[] | null;
  shareholderBreakdown?: { shareholderId: number; shareholderName?: string | null; sharePercentage: number; shareAmount: number; paidAmount?: number; remainingDebt?: number }[] | null;
}) {
  return a.shareholderShares ?? a.shareholderBreakdown ?? [];
}

export default function FullReportsPage() {
  const [mode,        setMode]        = useState<ReportMode>("shareholders");
  const [shReports,   setShReports]   = useState<ShareholderComprehensiveReportDto[]>([]);
  const [projReports, setProjReports] = useState<ProjectComprehensiveReportDto[]>([]);
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState("");
  const [expandedId,  setExpandedId]  = useState<number | null>(null);

  const [selectedSh,   setSelectedSh]   = useState<string>("");
  const [selectedUnit, setSelectedUnit] = useState<string>("");

  const { shareholders } = useShareholders();
  const { units }        = useUnits();

  const loadSingleShareholder = useCallback(async (shId: number) => {
    setLoading(true); setError(""); setExpandedId(null);
    try {
      const d = await api.reports.shareholder(shId);
      setShReports(d ? [d] : []);
    } catch (err) { setError((err as Error).message); }
    finally { setLoading(false); }
  }, []);

  const loadAllShareholders = useCallback(async () => {
    setLoading(true); setError(""); setExpandedId(null);
    try { const d = await api.reports.allShareholders(); setShReports(Array.isArray(d) ? d : []); }
    catch (err) { setError((err as Error).message); }
    finally { setLoading(false); }
  }, []);

  const loadSingleProject = useCallback(async (unitId: number) => {
    setLoading(true); setError(""); setExpandedId(null);
    try {
      const d = await api.reports.project(unitId);
      setProjReports(d ? [d] : []);
    } catch (err) { setError((err as Error).message); }
    finally { setLoading(false); }
  }, []);

  const loadAllProjects = useCallback(async () => {
    setLoading(true); setError(""); setExpandedId(null);
    try { const d = await api.reports.allProjects(); setProjReports(Array.isArray(d) ? d : []); }
    catch (err) { setError((err as Error).message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    if (mode === "shareholders") {
      if (selectedSh) loadSingleShareholder(parseInt(selectedSh));
      else loadAllShareholders();
    } else {
      if (selectedUnit) loadSingleProject(parseInt(selectedUnit));
      else loadAllProjects();
    }
    setExpandedId(null);
  }, [mode]); // eslint-disable-line

  function refresh() {
    if (mode === "shareholders") {
      if (selectedSh) loadSingleShareholder(parseInt(selectedSh));
      else loadAllShareholders();
    } else {
      if (selectedUnit) loadSingleProject(parseInt(selectedUnit));
      else loadAllProjects();
    }
  }

  const tabs = [
    { key: "shareholders" as const, label: "تقارير المساهمين", icon: Users },
    { key: "projects"     as const, label: "تقارير المشاريع",  icon: Building2 },
  ];

  /* ── عنوان الطباعة الديناميكي ── */
  const printTitle = [
    mode === "shareholders"
      ? selectedSh
        ? (shareholders.find(s => String(s.id) === selectedSh)?.fullName ?? `مساهم #${selectedSh}`)
        : "جميع المساهمين"
      : selectedUnit
        ? (units.find(u => String(u.id) === selectedUnit)?.name ?? units.find(u => String(u.id) === selectedUnit)?.code ?? `مشروع #${selectedUnit}`)
        : "جميع المشاريع",
    new Date().toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" }),
  ].filter(Boolean).join(" | ");

  const printSubtitle = mode === "shareholders" ? "التقرير الشامل — المساهمين" : "التقرير الشامل — المشاريع";

  return (
    <DashboardShell title="التقارير الشاملة" printName={printTitle}>
      <PageHeader
        title="التقارير الشاملة"
        subtitle="تقارير تفصيلية كاملة للمساهمين والمشاريع"
        actions={
          <div className="flex gap-2">
            <button onClick={refresh}
              className="w-9 h-9 rounded-xl border flex items-center justify-center" style={cStyle()}>
              <RefreshCw className="w-4 h-4" style={{ color: "var(--muted)" }} />
            </button>
            <button onClick={() => window.print()}
              className="flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-xl text-white no-print"
              style={{ background: "linear-gradient(135deg,#6366f1,#7c3aed)" }}>
              <Printer className="w-4 h-4" /> طباعة
            </button>
          </div>
        }
      />

      {/* Tabs */}
      <div className="flex gap-1 p-1 rounded-2xl mb-4 w-fit no-print"
        style={{ background: "var(--input-bg)", border: "1px solid var(--card-border)" }}>
        {tabs.map(t => {
          const Icon = t.icon;
          const isActive = mode === t.key;
          return (
            <button key={t.key} onClick={() => setMode(t.key)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all"
              style={isActive
                ? { background: "linear-gradient(135deg,#6366f1,#7c3aed)", color: "#fff", boxShadow: "0 3px 12px rgba(99,102,241,.3)" }
                : { color: "var(--muted)" }}>
              <Icon className="w-4 h-4" />{t.label}
            </button>
          );
        })}
      </div>

      {/* Dropdown filter */}
      <div className="flex flex-wrap gap-2 mb-5 no-print">
        {mode === "shareholders" ? (
          <>
            <div className="relative min-w-56">
              <Users className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: "var(--muted)" }} />
              <select value={selectedSh}
                onChange={e => {
                  const v = e.target.value;
                  setSelectedSh(v);
                  if (v) loadSingleShareholder(parseInt(v));
                  else loadAllShareholders();
                }}
                className="w-full pr-9 pl-4 py-2 rounded-xl text-sm border focus:outline-none appearance-none"
                style={iStyle()}>
                <option value="">كل المساهمين</option>
                {shareholders.map(s => <option key={s.id} value={s.id}>{s.fullName ?? `#${s.id}`}</option>)}
              </select>
            </div>
            {selectedSh && (
              <button onClick={() => { setSelectedSh(""); loadAllShareholders(); }}
                className="px-3 py-2 rounded-xl text-xs font-medium border"
                style={{ color: "#ef4444", borderColor: "rgba(239,68,68,.3)", background: "rgba(239,68,68,.06)" }}>
                عرض الكل
              </button>
            )}
          </>
        ) : (
          <>
            <div className="relative min-w-56">
              <Building2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: "var(--muted)" }} />
              <select value={selectedUnit}
                onChange={e => {
                  const v = e.target.value;
                  setSelectedUnit(v);
                  if (v) loadSingleProject(parseInt(v));
                  else loadAllProjects();
                }}
                className="w-full pr-9 pl-4 py-2 rounded-xl text-sm border focus:outline-none appearance-none"
                style={iStyle()}>
                <option value="">كل المشاريع</option>
                {units.map(u => <option key={u.id} value={u.id}>{u.name ?? u.code}</option>)}
              </select>
            </div>
            {selectedUnit && (
              <button onClick={() => { setSelectedUnit(""); loadAllProjects(); }}
                className="px-3 py-2 rounded-xl text-xs font-medium border"
                style={{ color: "#ef4444", borderColor: "rgba(239,68,68,.3)", background: "rgba(239,68,68,.06)" }}>
                عرض الكل
              </button>
            )}
          </>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl mb-4 text-sm"
          style={{ background: "rgba(239,68,68,.1)", border: "1px solid rgba(239,68,68,.25)", color: "#ef4444" }}>
          <AlertCircle className="w-4 h-4 shrink-0" /> {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}</div>
      ) : mode === "shareholders" ? (
        <ShareholdersReport reports={shReports} expandedId={expandedId} setExpandedId={setExpandedId} />
      ) : (
        <ProjectsReport reports={projReports} expandedId={expandedId} setExpandedId={setExpandedId} />
      )}
    </DashboardShell>
  );
}

/* ══════════════════════════════════════════════════════
   تقارير المساهمين
══════════════════════════════════════════════════════ */
function ShareholdersReport({ reports, expandedId, setExpandedId }: {
  reports: ShareholderComprehensiveReportDto[];
  expandedId: number | null;
  setExpandedId: (id: number | null) => void;
}) {
  if (!reports.length) return (
    <div className="rounded-2xl border py-16 text-center" style={cStyle()}>
      <Users className="w-10 h-10 mx-auto mb-3 opacity-20" style={{ color: "var(--muted)" }} />
      <p className="text-sm" style={{ color: "var(--muted)" }}>لا توجد بيانات</p>
    </div>
  );

  const totalDebt = reports.reduce((s, r) => s + (r.totalRemainingDebt ?? 0), 0);
  const totalPaid = reports.reduce((s, r) => s + (r.totalPaidAmount  ?? 0), 0);

  return (
    <div className="space-y-4">
      {/* إجمالي عام */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-2">
        {[
          { label: "إجمالي المساهمين",  value: reports.length,                                               clr: "#6366f1", fmt: false },
          { label: "إجمالي المدفوعات",  value: totalPaid,                                                    clr: "#10b981", fmt: true  },
          { label: "إجمالي الديون",     value: totalDebt,                                                    clr: "#ef4444", fmt: true  },
          { label: "لديهم دين",         value: reports.filter(r => (r.totalRemainingDebt ?? 0) > 0).length, clr: "#f59e0b", fmt: false },
        ].map(({ label, value, clr, fmt }) => (
          <div key={label} className="rounded-2xl p-4 text-center" style={{ background: `${clr}10`, border: `1px solid ${clr}30` }}>
            <p className="text-xs mb-1" style={{ color: "var(--muted)" }}>{label}</p>
            <p className="text-lg font-bold" style={{ color: clr }}>{fmt ? formatCurrency(value as number) : value}</p>
          </div>
        ))}
      </div>

      {reports.map(r => {
        const shId   = r.profile?.id ?? r.profile?.shareholderId ?? 0;
        const isOpen = expandedId === shId;
        const hasDebt = (r.totalRemainingDebt ?? 0) > 0;

        return (
          <div key={shId} className="rounded-2xl border overflow-hidden" style={cStyle()}>
            {/* Header */}
            <div className="flex items-center gap-4 px-5 py-4 cursor-pointer"
              style={{ background: isOpen ? "rgba(99,102,241,.04)" : "transparent" }}
              onMouseEnter={e => { if (!isOpen) e.currentTarget.style.background = "rgba(128,128,128,.04)"; }}
              onMouseLeave={e => { if (!isOpen) e.currentTarget.style.background = "transparent"; }}
              onClick={() => setExpandedId(isOpen ? null : shId)}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold shrink-0"
                style={{ background: "linear-gradient(135deg,#6366f1,#7c3aed)" }}>
                {(r.profile?.fullName ?? "؟")[0]}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm" style={{ color: "var(--foreground)" }}>
                  {r.profile?.fullName ?? `مساهم #${shId}`}
                </p>
                <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>
                  {r.profile?.nationalId && <span className="ml-3">{r.profile.nationalId}</span>}
                  {r.profile?.phone && <span>{r.profile.phone}</span>}
                </p>
              </div>
              <div className="hidden sm:flex items-center gap-5 shrink-0">
                {[
                  { label: "المشاريع",  value: r.totalProjectsCount,          clr: "#6366f1", fmt: false },
                  { label: "الشقق",     value: r.totalApartmentsCoOwnedCount, clr: "#0ea5e9", fmt: false },
                  { label: "المدفوعات", value: r.totalPaidAmount,             clr: "#10b981", fmt: true  },
                  { label: "الدين",     value: r.totalRemainingDebt,          clr: hasDebt ? "#f59e0b" : "#10b981", fmt: true },
                ].map(({ label, value, clr, fmt }) => (
                  <div key={label} className="text-center">
                    <p className="text-[11px] mb-1" style={{ color: "var(--muted)" }}>{label}</p>
                    <p className="text-sm font-bold" style={{ color: clr }}>{fmt ? formatCurrency(value as number) : value}</p>
                  </div>
                ))}
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full shrink-0"
                style={hasDebt
                  ? { background: "rgba(245,158,11,.1)", color: "#f59e0b" }
                  : { background: "rgba(16,185,129,.1)",  color: "#10b981" }}>
                {hasDebt ? "لديه دين" : "مسدَّد ✓"}
              </span>
              {isOpen
                ? <ChevronUp   className="w-4 h-4 shrink-0" style={{ color: "var(--muted)" }} />
                : <ChevronDown className="w-4 h-4 shrink-0" style={{ color: "var(--muted)" }} />}
            </div>

            {/* Expanded */}
            {isOpen && (
              <div className="border-t px-5 pb-5 pt-4 space-y-4" style={{ borderColor: "var(--card-border)" }}>

                {/* 4 كروت إجمالية */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: "إجمالي المطلوب", value: r.totalOwedAmount,    clr: "#ef4444", icon: TrendingDown },
                    { label: "المدفوعات",       value: r.totalPaidAmount,    clr: "#10b981", icon: CreditCard   },
                    { label: "الرصيد الدائن",  value: r.totalCreditBalance, clr: "#6366f1", icon: Wallet       },
                    { label: "الدين المتبقي",  value: r.totalRemainingDebt, clr: hasDebt ? "#f59e0b" : "#10b981", icon: Wallet },
                  ].map(({ label, value, clr, icon: Icon }) => (
                    <div key={label} className="rounded-xl p-3 flex items-center gap-2" style={{ background: `${clr}10` }}>
                      <Icon className="w-4 h-4 shrink-0" style={{ color: clr }} />
                      <div>
                        <p className="text-[10px]" style={{ color: "var(--muted)" }}>{label}</p>
                        <p className="text-sm font-bold" style={{ color: clr }}>{formatCurrency(value ?? 0)}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* مشاريعه مع تفصيل الجرود */}
                {r.projects && r.projects.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold" style={{ color: "var(--muted)" }}>المشاريع والجرود</p>
                    {r.projects.map(p => {
                      const audits       = p.audits ?? p.unitAudits ?? [];
                      const closedAudits = audits.filter(a =>  auditIsClosed(a));
                      const pendingAudit = audits.find(a   => !auditIsClosed(a));

                      return (
                        <div key={p.unitId} className="rounded-xl overflow-hidden border" style={{ borderColor: "var(--card-border)" }}>
                          {/* header الوحدة */}
                          <div className="flex items-center justify-between px-4 py-2.5 flex-wrap gap-2"
                            style={{ background: "rgba(99,102,241,.06)" }}>
                            <span className="text-xs font-bold" style={{ color: "#6366f1" }}>
                              {p.unitName ?? `وحدة #${p.unitId}`}
                              <span className="font-normal mr-2" style={{ color: "var(--muted)" }}>
                                {p.sharesCount} سهم ({(p.sharePercentage ?? 0).toFixed(4).replace(/\.?0+$/, '')}%)
                              </span>
                            </span>
                            <div className="flex gap-3 text-xs">
                              <span style={{ color: "#ef4444" }}>م: {formatCurrency(p.totalOwed ?? p.owedAmount ?? 0)}</span>
                              <span style={{ color: "#10b981" }}>د: {formatCurrency(p.totalPaid ?? p.paidAmount ?? 0)}</span>
                              <span style={{ color: (p.totalDebt ?? p.debtAmount ?? 0) > 0 ? "#f59e0b" : "#10b981", fontWeight: 700 }}>
                                {(p.totalDebt ?? p.debtAmount ?? 0) > 0
                                  ? `دين: ${formatCurrency(p.totalDebt ?? p.debtAmount ?? 0)}`
                                  : "مسدَّد ✓"}
                              </span>
                            </div>
                          </div>

                          {/* الجرد المفتوح */}
                          {pendingAudit && (
                            <div className="flex items-center justify-between px-4 py-2.5 flex-wrap gap-2 border-b"
                              style={{ borderColor: "rgba(245,158,11,.25)", background: "rgba(245,158,11,.05)" }}>
                              <span className="text-xs font-semibold flex items-center gap-1.5" style={{ color: "#f59e0b" }}>
                                <BookOpen className="w-3.5 h-3.5" />
                                ⏳ {auditLabel(pendingAudit)} — جاري الآن
                              </span>
                              <div className="flex gap-3 text-xs">
                                <span style={{ color: "var(--muted)" }}>من {formatDate(pendingAudit.fromDate)}</span>
                                <span style={{ color: "#ef4444", fontWeight: 700 }}>
                                  المصاريف: {formatCurrency(auditTotalExpenses(pendingAudit))}
                                </span>
                                {(pendingAudit.shareholderAuditShare != null) ? (
                                  <span style={{ color: "#f59e0b", fontWeight: 700 }}>
                                    نصيبه: {formatCurrency(pendingAudit.shareholderAuditShare)}
                                  </span>
                                ) : pendingAudit.shareholderShare?.shareAmount != null ? (
                                  <span style={{ color: "#f59e0b", fontWeight: 700 }}>
                                    نصيبه: {formatCurrency(pendingAudit.shareholderShare.shareAmount)}
                                  </span>
                                ) : null}
                              </div>
                            </div>
                          )}

                          {/* جدول الجرود المقفولة */}
                          {closedAudits.length > 0 && (
                            <table className="w-full text-xs">
                              <thead>
                                <tr style={{ borderBottom: "1px solid var(--card-border)", background: "rgba(128,128,128,.03)" }}>
                                  {["الجرد", "الفترة", "إجمالي المصاريف", "نصيبه", "دفع", "متبقي"].map((h, i) => (
                                    <th key={h} style={{ padding: "5px 10px", color: "var(--muted)", fontWeight: 600, textAlign: i === 0 ? "right" : "center", fontSize: 10 }}>{h}</th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {closedAudits.map(a => {
                                  const shareAmt = a.shareholderAuditShare ?? a.shareholderShare?.shareAmount;
                                  const paidAmt  = a.shareholderAuditPaid  ?? a.shareholderShare?.paidAmount;
                                  const debtAmt  = a.shareholderAuditDebt  ?? a.shareholderShare?.remainingDebt;
                                  return (
                                    <tr key={auditKey(a)} style={{ borderBottom: "1px solid var(--card-border)" }}>
                                      <td style={{ padding: "7px 10px", color: "var(--foreground)", fontWeight: 600 }}>
                                        {auditLabel(a)}
                                        <span className="mr-1 text-[10px] px-1 rounded"
                                          style={{ background: "rgba(16,185,129,.1)", color: "#10b981" }}>✓ مقفول</span>
                                      </td>
                                      <td style={{ padding: "7px 10px", color: "var(--muted)", textAlign: "center", whiteSpace: "nowrap" }}>
                                        {formatDate(a.fromDate)}{a.closedAt ? ` — ${formatDate(a.closedAt)}` : ""}
                                      </td>
                                      <td style={{ padding: "7px 10px", fontWeight: 700, color: "#ef4444", textAlign: "center" }}>
                                        {formatCurrency(auditTotalExpenses(a))}
                                      </td>
                                      <td style={{ padding: "7px 10px", fontWeight: 700, color: "#6366f1", textAlign: "center" }}>
                                        {shareAmt != null ? formatCurrency(shareAmt) : "—"}
                                      </td>
                                      <td style={{ padding: "7px 10px", fontWeight: 700, color: "#10b981", textAlign: "center" }}>
                                        {paidAmt != null ? formatCurrency(paidAmt) : "—"}
                                      </td>
                                      <td style={{ padding: "7px 10px", fontWeight: 700, textAlign: "center",
                                        color: (debtAmt ?? 0) > 0 ? "#f59e0b" : "#10b981" }}>
                                        {debtAmt != null ? ((debtAmt > 0) ? formatCurrency(debtAmt) : "✓") : "—"}
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          )}

                          {audits.length === 0 && (
                            <p className="text-xs px-4 py-2.5" style={{ color: "var(--muted)" }}>لا توجد جرود مسجلة</p>
                          )}
                        </div>
                      );
                    })}

                    {/* إجمالي المشاريع */}
                    <div className="flex justify-between px-4 py-2.5 rounded-xl text-xs"
                      style={{ background: "rgba(128,128,128,.06)" }}>
                      <span style={{ color: "var(--muted)" }}>الإجمالي ({r.projects.length} مشروع)</span>
                      <div className="flex gap-4">
                        <span style={{ color: "#ef4444" }}>م: {formatCurrency(r.projects.reduce((s, p) => s + (p.totalOwed ?? p.owedAmount ?? 0), 0))}</span>
                        <span style={{ color: "#10b981" }}>د: {formatCurrency(r.projects.reduce((s, p) => s + (p.totalPaid ?? p.paidAmount ?? 0), 0))}</span>
                        <span style={{ color: "#f59e0b", fontWeight: 700 }}>
                          دين: {formatCurrency(r.projects.reduce((s, p) => s + (p.totalDebt ?? p.debtAmount ?? 0), 0))}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* ملكياته */}
                {r.apartmentOwnerships && r.apartmentOwnerships.length > 0 && (
                  <div className="rounded-xl overflow-hidden border" style={{ borderColor: "var(--card-border)" }}>
                    <div className="px-4 py-2.5 text-xs font-semibold flex items-center gap-2"
                      style={{ background: "rgba(14,165,233,.06)", color: "#0ea5e9" }}>
                      <Home className="w-3.5 h-3.5" /> ملكياته ({r.apartmentOwnerships.length} شقة)
                    </div>
                    <div className="divide-y" style={{ borderColor: "var(--card-border)" }}>
                      {r.apartmentOwnerships.map(o => (
                        <div key={o.apartmentId} className="flex items-center justify-between px-4 py-2.5">
                          <span className="text-xs" style={{ color: "var(--foreground)" }}>
                            شقة {o.apartmentNumber ?? o.apartmentId}
                          </span>
                          <span className="text-xs font-bold" style={{ color: "#6366f1" }}>
                            {o.ownershipPercentage.toFixed(4).replace(/\.?0+$/, '')}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* سجل الحركات */}
                {r.transactions && r.transactions.length > 0 && (
                  <div className="rounded-xl overflow-hidden border" style={{ borderColor: "var(--card-border)" }}>
                    <div className="px-4 py-2.5 text-xs font-semibold flex items-center gap-2"
                      style={{ background: "rgba(99,102,241,.06)", color: "#6366f1" }}>
                      <FileText className="w-3.5 h-3.5" /> سجل الحركات ({r.transactions.length})
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs">
                        <thead>
                          <tr style={{ borderBottom: "1px solid var(--card-border)", background: "rgba(128,128,128,.03)" }}>
                            {["التاريخ", "الوصف", "النوع", "المبلغ"].map((h, i) => (
                              <th key={h} style={{ padding: "5px 10px", color: "var(--muted)", fontWeight: 600, textAlign: i === 0 || i === 2 ? "center" : "right", fontSize: 10 }}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {r.transactions.map(tx => {
                            const isExp  = tx.type === FinanceType.Expense;
                            const rawDate = tx.date ?? "";
                            return (
                              <tr key={tx.id} style={{ borderBottom: "1px solid var(--card-border)" }}>
                                <td style={{ padding: "6px 10px", color: "var(--muted)", textAlign: "center", whiteSpace: "nowrap" }}>
                                  {rawDate && !rawDate.startsWith("0001") ? formatDate(rawDate) : "—"}
                                </td>
                                <td style={{ padding: "6px 10px", color: "var(--foreground)" }}>{tx.description || "—"}</td>
                                <td style={{ padding: "6px 10px", textAlign: "center" }}>
                                  <span className="flex items-center justify-center gap-1 text-[10px] font-semibold"
                                    style={{ color: isExp ? "#ef4444" : "#10b981" }}>
                                    {isExp ? <ArrowDownCircle className="w-3 h-3" /> : <ArrowUpCircle className="w-3 h-3" />}
                                    {isExp ? "مديونية" : "سداد"}
                                  </span>
                                </td>
                                <td style={{ padding: "6px 10px", fontWeight: 700, textAlign: "right", color: isExp ? "#ef4444" : "#10b981" }}>
                                  {isExp ? "−" : "+"} {formatCurrency(tx.amount)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ══════════════════════════════════════════════════════
   تقارير المشاريع
══════════════════════════════════════════════════════ */
function ProjectsReport({ reports, expandedId, setExpandedId }: {
  reports: ProjectComprehensiveReportDto[];
  expandedId: number | null;
  setExpandedId: (id: number | null) => void;
}) {
  if (!reports.length) return (
    <div className="rounded-2xl border py-16 text-center" style={cStyle()}>
      <Building2 className="w-10 h-10 mx-auto mb-3 opacity-20" style={{ color: "var(--muted)" }} />
      <p className="text-sm" style={{ color: "var(--muted)" }}>لا توجد بيانات</p>
    </div>
  );

  return (
    <div className="space-y-4">
      {reports.map(r => {
        const unitId = r.projectInfo?.unitId ?? 0;
        const isOpen = expandedId === unitId;

        const totalCost      = r.financialSummary?.totalProjectCost ?? r.financialSummary?.totalCost ?? 0;
        const totalCollected = r.financialSummary?.totalCollectedFromShareholders ?? r.financialSummary?.totalPaymentsReceived ?? 0;
        const remaining      = r.shareholders
          ? r.shareholders.reduce((s, sh) => s + (sh.totalDebt ?? sh.debtAmount ?? 0), 0)
          : Math.max(0, totalCost - totalCollected);

        const allAudits    = r.audits ?? r.unitAudits ?? [];
        const closedAudits = allAudits.filter(a =>  auditIsClosed(a));
        const pendingAudit = allAudits.find(a    => !auditIsClosed(a));

        return (
          <div key={unitId} className="rounded-2xl border overflow-hidden" style={cStyle()}>
            {/* Header */}
            <div className="flex items-center gap-4 px-5 py-4 cursor-pointer"
              style={{ background: isOpen ? "rgba(99,102,241,.04)" : "transparent" }}
              onMouseEnter={e => { if (!isOpen) e.currentTarget.style.background = "rgba(128,128,128,.04)"; }}
              onMouseLeave={e => { if (!isOpen) e.currentTarget.style.background = "transparent"; }}
              onClick={() => setExpandedId(isOpen ? null : unitId)}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold shrink-0"
                style={{ background: "linear-gradient(135deg,#6366f1,#7c3aed)" }}>
                {(r.projectInfo?.code ?? r.projectInfo?.name ?? "P")[0]}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm" style={{ color: "var(--foreground)" }}>
                  {r.projectInfo?.name ?? r.projectInfo?.unitName ?? `وحدة #${unitId}`}
                  {(r.projectInfo?.code ?? r.projectInfo?.unitCode) && (
                    <span className="font-normal text-xs mr-2" style={{ color: "var(--muted)" }}>
                      ({r.projectInfo?.code ?? r.projectInfo?.unitCode})
                    </span>
                  )}
                </p>
                <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>
                  {r.projectInfo?.address && <span className="ml-3">{r.projectInfo.address}</span>}
                  {r.projectInfo?.numFloors} طوابق · {r.projectInfo?.totalApartments} شقة
                </p>
              </div>
              <div className="hidden sm:flex items-center gap-5 shrink-0">
                {[
                  { label: "المساهمون",     value: r.shareholders?.length ?? 0, clr: "#6366f1", fmt: false },
                  { label: "إجمالي التكلفة", value: totalCost,                  clr: "#ef4444", fmt: true  },
                  { label: "المحصَّل",      value: totalCollected,              clr: "#10b981", fmt: true  },
                  { label: "الدين المتبقي",  value: remaining,                  clr: remaining > 0 ? "#f59e0b" : "#10b981", fmt: true },
                ].map(({ label, value, clr, fmt }) => (
                  <div key={label} className="text-center">
                    <p className="text-[11px] mb-1" style={{ color: "var(--muted)" }}>{label}</p>
                    <p className="text-sm font-bold" style={{ color: clr }}>{fmt ? formatCurrency(value as number) : value}</p>
                  </div>
                ))}
              </div>
              {isOpen
                ? <ChevronUp   className="w-4 h-4 shrink-0" style={{ color: "var(--muted)" }} />
                : <ChevronDown className="w-4 h-4 shrink-0" style={{ color: "var(--muted)" }} />}
            </div>

            {/* Expanded */}
            {isOpen && (
              <div className="border-t px-5 pb-5 pt-4 space-y-4" style={{ borderColor: "var(--card-border)" }}>

                {/* كروت ملخص مالي */}
                {r.financialSummary && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { label: "إجمالي تكلفة المشروع",  value: totalCost,                                                                          clr: "#ef4444" },
                      { label: "مصروفات مدفوعة",         value: r.financialSummary.totalExpensesPaid ?? r.financialSummary.totalProjectExpenses ?? 0, clr: "#f59e0b" },
                      { label: "المحصَّل من المساهمين",  value: totalCollected,                                                                    clr: "#10b981" },
                      { label: "الدين المتبقي الكلي",   value: remaining,                                                                          clr: remaining > 0 ? "#f59e0b" : "#10b981" },
                    ].map(({ label, value, clr }) => (
                      <div key={label} className="rounded-xl p-3 text-center" style={{ background: `${clr}10` }}>
                        <p className="text-[10px] mb-1" style={{ color: "var(--muted)" }}>{label}</p>
                        <p className="text-sm font-bold" style={{ color: clr }}>{formatCurrency(value)}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* ملخص الجرود */}
                {allAudits.length > 0 && (
                  <div className="rounded-xl overflow-hidden border" style={{ borderColor: "var(--card-border)" }}>
                    <div className="px-4 py-2.5 text-xs font-semibold flex items-center gap-2"
                      style={{ background: "rgba(16,185,129,.06)", color: "#10b981" }}>
                      <BarChart3 className="w-3.5 h-3.5" />
                      جرود الوحدة ({allAudits.length})
                      {r.auditsSummary && (
                        <span className="mr-2 font-normal" style={{ color: "var(--muted)" }}>
                          موزَّع: {formatCurrency(r.auditsSummary.totalDistributed)} · محصَّل: {formatCurrency(r.auditsSummary.totalCollected)}
                        </span>
                      )}
                    </div>
                    {allAudits.map(a => {
                      const closed    = auditIsClosed(a);
                      const breakdown = auditBreakdown(a);
                      return (
                        <div key={auditKey(a)} className="border-b" style={{ borderColor: "var(--card-border)" }}>
                          <div className="flex items-center justify-between px-4 py-2 flex-wrap gap-2"
                            style={{ background: closed ? "rgba(128,128,128,.03)" : "rgba(245,158,11,.04)" }}>
                            <span className="text-xs font-semibold" style={{ color: "var(--foreground)" }}>
                              {auditLabel(a)}
                              <span className="mr-2 text-[10px] px-1.5 py-0.5 rounded"
                                style={closed
                                  ? { background: "rgba(16,185,129,.1)", color: "#10b981" }
                                  : { background: "rgba(245,158,11,.1)", color: "#f59e0b" }}>
                                {closed ? "✓ مقفول" : "⏳ مفتوح"}
                              </span>
                            </span>
                            <div className="flex gap-3 text-xs">
                              <span style={{ color: "var(--muted)" }}>
                                {formatDate(a.fromDate)}{a.closedAt ? ` → ${formatDate(a.closedAt)}` : ""}
                              </span>
                              <span style={{ color: "#ef4444", fontWeight: 700 }}>
                                إجمالي: {formatCurrency(auditTotalExpenses(a))}
                              </span>
                            </div>
                          </div>
                          {breakdown.length > 0 && (
                            <table className="w-full text-xs">
                              <thead>
                                <tr style={{ borderBottom: "1px solid var(--card-border)" }}>
                                  {["المساهم", "نسبته %", "حصته", "دفع", "متبقي"].map((h, i) => (
                                    <th key={h} style={{ padding: "5px 10px", color: "var(--muted)", fontWeight: 600, textAlign: i === 0 ? "right" : "center", fontSize: 10 }}>{h}</th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {breakdown.map(s => (
                                  <tr key={s.shareholderId} style={{ borderBottom: "1px solid var(--card-border)" }}>
                                    <td style={{ padding: "6px 10px", color: "var(--foreground)" }}>{s.shareholderName ?? `#${s.shareholderId}`}</td>
                                    <td style={{ padding: "6px 10px", color: "var(--muted)", textAlign: "center" }}>{s.sharePercentage.toFixed(4).replace(/\.?0+$/, '')}%</td>
                                    <td style={{ padding: "6px 10px", fontWeight: 700, color: "#6366f1", textAlign: "center" }}>{formatCurrency(s.shareAmount)}</td>
                                    <td style={{ padding: "6px 10px", fontWeight: 700, color: "#10b981", textAlign: "center" }}>{s.paidAmount != null ? formatCurrency(s.paidAmount) : "—"}</td>
                                    <td style={{ padding: "6px 10px", fontWeight: 700, textAlign: "center", color: (s.remainingDebt ?? 0) > 0 ? "#f59e0b" : "#10b981" }}>
                                      {s.remainingDebt != null ? (s.remainingDebt > 0 ? formatCurrency(s.remainingDebt) : "✓") : "—"}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* المساهمون — مع تفصيل الجرود لكل مساهم */}
                {r.shareholders && r.shareholders.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold" style={{ color: "var(--muted)" }}>
                      المساهمون ({r.shareholders.length}) — تفصيل الجرود
                    </p>
                    {r.shareholders.map(s => {
                      const shName  = s.fullName ?? s.shareholderName ?? `#${s.shareholderId}`;
                      const owed    = s.totalOwed ?? s.owedAmount ?? 0;
                      const paid    = s.totalPaid ?? s.paidAmount ?? 0;
                      const debt    = s.totalDebt ?? s.debtAmount ?? 0;
                      const hasDebt = debt > 0;

                      return (
                        <div key={s.shareholderId} className="rounded-xl overflow-hidden border" style={{ borderColor: "var(--card-border)" }}>
                          {/* header المساهم */}
                          <div className="flex items-center justify-between px-4 py-3 flex-wrap gap-2"
                            style={{ background: "rgba(99,102,241,.06)" }}>
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0"
                                style={{ background: "linear-gradient(135deg,#6366f1,#7c3aed)" }}>
                                {shName[0]}
                              </div>
                              <span className="text-xs font-bold" style={{ color: "#6366f1" }}>{shName}</span>
                              <span className="text-[10px] px-1.5 py-0.5 rounded-full"
                                style={{ background: "rgba(99,102,241,.1)", color: "#6366f1" }}>
                                {s.sharesCount} سهم · {(s.sharePercentage ?? 0).toFixed(4).replace(/\.?0+$/, '')}%
                              </span>
                            </div>
                            <div className="flex gap-3 text-xs">
                              <span style={{ color: "#ef4444" }}>م: {formatCurrency(owed)}</span>
                              <span style={{ color: "#10b981" }}>د: {formatCurrency(paid)}</span>
                              <span style={{ color: hasDebt ? "#f59e0b" : "#10b981", fontWeight: 700 }}>
                                {hasDebt ? `دين: ${formatCurrency(debt)}` : "مسدَّد ✓"}
                              </span>
                            </div>
                          </div>

                          {/* الجرد المفتوح لهذا المساهم */}
                          {pendingAudit && (() => {
                            const myShare  = auditBreakdown(pendingAudit).find(x => x.shareholderId === s.shareholderId);
                            const shareAmt = myShare?.shareAmount ?? (auditTotalExpenses(pendingAudit) * (s.sharePercentage ?? 0) / 100);
                            return (
                              <div className="flex items-center justify-between px-4 py-2.5 border-b flex-wrap gap-2"
                                style={{ borderColor: "rgba(245,158,11,.25)", background: "rgba(245,158,11,.04)" }}>
                                <span className="text-xs font-semibold flex items-center gap-1.5" style={{ color: "#f59e0b" }}>
                                  <BookOpen className="w-3.5 h-3.5" />
                                  ⏳ {auditLabel(pendingAudit)} — جاري
                                </span>
                                <div className="flex gap-3 text-xs">
                                  <span style={{ color: "var(--muted)" }}>من {formatDate(pendingAudit.fromDate)}</span>
                                  <span style={{ color: "#ef4444" }}>إجمالي: {formatCurrency(auditTotalExpenses(pendingAudit))}</span>
                                  <span style={{ color: "#f59e0b", fontWeight: 700 }}>نصيبه: {formatCurrency(shareAmt)}</span>
                                </div>
                              </div>
                            );
                          })()}

                          {/* الجرود المقفولة لهذا المساهم */}
                          {closedAudits.length > 0 && (
                            <table className="w-full text-xs">
                              <thead>
                                <tr style={{ borderBottom: "1px solid var(--card-border)", background: "rgba(128,128,128,.03)" }}>
                                  {["الجرد", "الفترة", "إجمالي المصاريف", "نصيبه", "دفع", "متبقي"].map((h, i) => (
                                    <th key={h} style={{ padding: "5px 10px", color: "var(--muted)", fontWeight: 600, textAlign: i === 0 ? "right" : "center", fontSize: 10 }}>{h}</th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {closedAudits.map(a => {
                                  const myShare  = auditBreakdown(a).find(x => x.shareholderId === s.shareholderId);
                                  const shareAmt = myShare?.shareAmount ?? (auditTotalExpenses(a) * (s.sharePercentage ?? 0) / 100);
                                  const paidAmt  = myShare?.paidAmount;
                                  const debtAmt  = myShare?.remainingDebt;
                                  return (
                                    <tr key={auditKey(a)} style={{ borderBottom: "1px solid var(--card-border)" }}>
                                      <td style={{ padding: "7px 10px", color: "var(--foreground)", fontWeight: 600 }}>
                                        {auditLabel(a)}
                                        <span className="mr-1 text-[10px] px-1 rounded"
                                          style={{ background: "rgba(16,185,129,.1)", color: "#10b981" }}>✓ مقفول</span>
                                      </td>
                                      <td style={{ padding: "7px 10px", color: "var(--muted)", textAlign: "center", whiteSpace: "nowrap" }}>
                                        {formatDate(a.fromDate)}{a.closedAt ? ` — ${formatDate(a.closedAt)}` : ""}
                                      </td>
                                      <td style={{ padding: "7px 10px", fontWeight: 700, color: "#ef4444", textAlign: "center" }}>
                                        {formatCurrency(auditTotalExpenses(a))}
                                      </td>
                                      <td style={{ padding: "7px 10px", fontWeight: 700, color: "#6366f1", textAlign: "center" }}>
                                        {formatCurrency(shareAmt)}
                                      </td>
                                      <td style={{ padding: "7px 10px", fontWeight: 700, color: "#10b981", textAlign: "center" }}>
                                        {paidAmt != null ? formatCurrency(paidAmt) : "—"}
                                      </td>
                                      <td style={{ padding: "7px 10px", fontWeight: 700, textAlign: "center",
                                        color: (debtAmt ?? 0) > 0 ? "#f59e0b" : "#10b981" }}>
                                        {debtAmt != null ? (debtAmt > 0 ? formatCurrency(debtAmt) : "✓") : "—"}
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          )}

                          {allAudits.length === 0 && (
                            <p className="text-xs px-4 py-2.5" style={{ color: "var(--muted)" }}>لا توجد جرود بعد</p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* الشقق */}
                {r.apartments && r.apartments.length > 0 && (
                  <div className="rounded-xl overflow-hidden border" style={{ borderColor: "var(--card-border)" }}>
                    <div className="px-4 py-2.5 text-xs font-semibold flex items-center gap-2"
                      style={{ background: "rgba(14,165,233,.06)", color: "#0ea5e9" }}>
                      <Home className="w-3.5 h-3.5" /> الشقق ({r.apartments.length})
                    </div>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 p-3">
                      {r.apartments.map(a => (
                        <div key={a.id} className="rounded-lg px-2 py-1.5 text-center text-xs" style={{ background: "rgba(128,128,128,.06)" }}>
                          <p className="font-semibold" style={{ color: "var(--foreground)" }}>شقة {a.apartmentNumber ?? a.id}</p>
                          <p style={{ color: "var(--muted)" }}>ط {a.floor ?? "—"}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* الملفات والوثائق */}
                {r.contractFolders && r.contractFolders.length > 0 && (
                  <div className="rounded-xl overflow-hidden border" style={{ borderColor: "var(--card-border)" }}>
                    <div className="px-4 py-2.5 text-xs font-semibold flex items-center gap-2"
                      style={{ background: "rgba(16,185,129,.06)", color: "#10b981" }}>
                      <FileText className="w-3.5 h-3.5" /> الملفات والوثائق ({r.contractFolders.length} فولدر)
                    </div>
                    <div className="divide-y" style={{ borderColor: "var(--card-border)" }}>
                      {r.contractFolders.map(folder => (
                        <div key={folder.folderName ?? "no-folder"}>
                          <div className="px-4 py-2 flex justify-between items-center" style={{ background: "rgba(128,128,128,.04)" }}>
                            <span className="text-xs font-semibold" style={{ color: "var(--foreground)" }}>{folder.folderName ?? "بدون فولدر"}</span>
                            <span className="text-[10px]" style={{ color: "var(--muted)" }}>{(folder.files ?? []).length} ملف</span>
                          </div>
                          {(folder.files ?? []).map(f => (
                            <div key={f.id} className="flex items-center justify-between px-4 py-2.5 border-t" style={{ borderColor: "var(--card-border)" }}>
                              <p className="text-xs font-medium" style={{ color: "var(--foreground)" }}>{f.fileName ?? "—"}</p>
                              <p className="text-xs" style={{ color: "var(--muted)" }}>{f.uploadedAt ? formatDate(f.uploadedAt) : "—"}</p>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* سجل الحركات المالية */}
                {r.financialTransactions && r.financialTransactions.length > 0 && (
                  <div className="rounded-xl overflow-hidden border" style={{ borderColor: "var(--card-border)" }}>
                    <div className="px-4 py-2.5 text-xs font-semibold flex items-center gap-2"
                      style={{ background: "rgba(99,102,241,.06)", color: "#6366f1" }}>
                      <BarChart3 className="w-3.5 h-3.5" /> سجل الحركات ({r.financialTransactions.length})
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs">
                        <thead>
                          <tr style={{ borderBottom: "1px solid var(--card-border)", background: "rgba(128,128,128,.03)" }}>
                            {["التاريخ", "الوصف", "المساهم", "النوع", "المبلغ"].map((h, i) => (
                              <th key={h} style={{ padding: "5px 10px", color: "var(--muted)", fontWeight: 600, textAlign: i === 0 || i === 3 ? "center" : "right", fontSize: 10 }}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {r.financialTransactions.map(tx => {
                            const isExp   = tx.type === FinanceType.Expense;
                            const rawDate = tx.date ?? "";
                            return (
                              <tr key={tx.id} style={{ borderBottom: "1px solid var(--card-border)" }}>
                                <td style={{ padding: "6px 10px", color: "var(--muted)", textAlign: "center", whiteSpace: "nowrap" }}>
                                  {rawDate && !rawDate.startsWith("0001") ? formatDate(rawDate) : "—"}
                                </td>
                                <td style={{ padding: "6px 10px", color: "var(--foreground)" }}>{tx.description || "—"}</td>
                                <td style={{ padding: "6px 10px", color: "var(--muted)" }}>{tx.shareholderName || "—"}</td>
                                <td style={{ padding: "6px 10px", textAlign: "center" }}>
                                  <span className="flex items-center justify-center gap-1 text-[10px] font-semibold"
                                    style={{ color: isExp ? "#ef4444" : "#10b981" }}>
                                    {isExp ? <ArrowDownCircle className="w-3 h-3" /> : <ArrowUpCircle className="w-3 h-3" />}
                                    {isExp ? "مديونية" : "سداد"}
                                  </span>
                                </td>
                                <td style={{ padding: "6px 10px", fontWeight: 700, textAlign: "right", color: isExp ? "#ef4444" : "#10b981" }}>
                                  {isExp ? "−" : "+"} {formatCurrency(tx.amount)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
