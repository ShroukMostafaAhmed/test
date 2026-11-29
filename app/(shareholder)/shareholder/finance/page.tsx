"use client";

import { useEffect, useState, useMemo } from "react";
import { TrendingDown, Wallet, RefreshCw, AlertCircle, ChevronDown, ChevronUp, FileText, BookOpen, Building2 } from "lucide-react";
import DashboardShell from "@/app/components/layout/DashboardShell";
import PageHeader from "@/app/components/ui/PageHeader";
import { Skeleton } from "@/app/components/ui/Skeleton";
import { api } from "@/app/lib/api";
import { getAuthUser } from "@/app/lib/auth";
import { MyProjectExpensesResponseDto, MyProjectDto, UnitAuditStatus, MyProjectPaymentsResponseDto } from "@/app/lib/types";
import { formatCurrency, formatDate } from "@/app/lib/utils";

function cStyle(): React.CSSProperties {
  return { background: "var(--card)", border: "1px solid var(--card-border)" };
}
function iStyle(): React.CSSProperties {
  return { background: "var(--input-bg)", borderColor: "var(--input-border)", color: "var(--foreground)" };
}

export default function ShareholderFinancePage() {
  const user          = getAuthUser();
  const shareholderId = user?.shareholderId ?? null;

  const [data,           setData]           = useState<MyProjectExpensesResponseDto | null>(null);
  const [paymentsData,   setPaymentsData]   = useState<MyProjectPaymentsResponseDto | null>(null);
  const [loading,        setLoading]        = useState(true);
  const [error,          setError]          = useState("");
  const [expanded,       setExpanded]       = useState<number | null>(null);
  const [selectedUnitId, setSelectedUnitId] = useState<number | "all">("all");
  // فيلتر بحث في جدول المصاريف — لكل مشروع
  const [expSearch, setExpSearch] = useState<Record<number, string>>({});

  async function load() {
    if (!shareholderId) { setLoading(false); return; }
    setLoading(true); setError("");
    try {
      const [expData, payData] = await Promise.all([
        api.finances.myProjectExpenses(shareholderId),
        api.finances.myProjectPayments(shareholderId).catch(() => null),
      ]);
      setData(expData ?? null);
      setPaymentsData(payData ?? null);
    } catch (err) { setError((err as Error).message); }
    finally { setLoading(false); }
  }

  useEffect(() => { load(); }, [shareholderId]); // eslint-disable-line

  /* فلترة المشاريع حسب الاختيار */
  const filteredProjects = useMemo(() => {
    if (!data?.projects) return [];
    if (selectedUnitId === "all") return data.projects;
    return data.projects.filter(p => p.unitId === selectedUnitId);
  }, [data, selectedUnitId]);

  /* الإجماليات — إما الكل أو المشروع المختار */
  const totalOwed   = selectedUnitId === "all"
    ? (data?.totalOwedAmount    ?? 0)
    : (filteredProjects[0]?.owedAmount   ?? 0);
  const totalPaid   = selectedUnitId === "all"
    ? (data?.totalPaidAmount    ?? 0)
    : (filteredProjects[0]?.paidAmount   ?? 0);
  const totalDebt   = selectedUnitId === "all"
    ? (data?.totalDebtAmount    ?? 0)
    : (filteredProjects[0]?.debtAmount   ?? 0);
  const totalCredit = selectedUnitId === "all"
    ? (data?.totalCreditBalance ?? 0)
    : (filteredProjects[0]?.creditBalance ?? 0);

  // printInfo لازم يكون قبل أي early return
  const printInfo = useMemo(() => {
    const name = user?.name ?? (shareholderId ? `مساهم #${shareholderId}` : "");
    const projectName = selectedUnitId === "all"
      ? "كل المشاريع"
      : (data?.projects?.find(p => p.unitId === selectedUnitId)?.unitName ?? `مشروع ${selectedUnitId}`);
    return [name, projectName].filter(Boolean).join(" | ");
  }, [user, shareholderId, data, selectedUnitId]);

  if (loading) return (
    <DashboardShell title="الماليه">
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}
        </div>
        {[...Array(2)].map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}
      </div>
    </DashboardShell>
  );

  return (
    <DashboardShell title="الماليه" printName={printInfo}>
      <PageHeader title="وضعي المالي"
        subtitle="ديونك ومدفوعاتك في كل مشروع"
        actions={
          <button onClick={load}
            className="w-9 h-9 rounded-xl border flex items-center justify-center" style={cStyle()}>
            <RefreshCw className="w-4 h-4" style={{ color: "var(--muted)" }} />
          </button>
        }
      />

      {error && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl mb-4 text-sm"
          style={{ background: "rgba(239,68,68,.1)", border: "1px solid rgba(239,68,68,.25)", color: "#ef4444" }}>
          <AlertCircle className="w-4 h-4 shrink-0" /> {error}
        </div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        {[
          { label: "إجمالي المطلوب",  value: totalOwed,   clr: "#ef4444", bg: "rgba(239,68,68,.1)",   icon: TrendingDown },
          { label: "إجمالي المسدَّد", value: totalPaid,   clr: "#10b981", bg: "rgba(16,185,129,.1)",  icon: Wallet },
          { label: "الدين المتبقي",   value: totalDebt,   clr: totalDebt > 0 ? "#f59e0b" : "#10b981",
            bg: totalDebt > 0 ? "rgba(245,158,11,.1)" : "rgba(16,185,129,.1)", icon: Wallet },
          ...(totalCredit > 0.009 ? [{ label: "الرصيد الدائن", value: totalCredit, clr: "#0ea5e9", bg: "rgba(14,165,233,.1)", icon: Wallet }] : []),
        ].map(({ label, value, clr, bg, icon: Icon }) => (
          <div key={label} className="rounded-2xl p-3 sm:p-4 flex items-start gap-2 sm:gap-3 overflow-hidden" style={cStyle()}>
            <div className="p-2 sm:p-2.5 rounded-xl shrink-0 mt-0.5" style={{ background: bg }}>
              <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" style={{ color: clr }} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] sm:text-xs font-medium mb-0.5 truncate" style={{ color: "var(--muted)" }}>{label}</p>
              <p className="text-sm sm:text-lg font-bold leading-tight break-all" style={{ color: clr }}>{formatCurrency(value)}</p>
            </div>
          </div>
        ))}
      </div>

      {/* فيلتر المشروع */}
      {data?.projects && data.projects.length > 1 && (
        <div className="flex items-center gap-2 mb-4 no-print">
          <Building2 className="w-4 h-4 shrink-0" style={{ color: "var(--muted)" }} />
          <select
            value={selectedUnitId}
            onChange={e => {
              const v = e.target.value;
              setSelectedUnitId(v === "all" ? "all" : parseInt(v));
              setExpanded(null);
            }}
            className="flex-1 px-3 py-2 rounded-xl text-sm border focus:outline-none appearance-none"
            style={iStyle()}>
            <option value="all">كل المشاريع ({data.projects.length})</option>
            {data.projects.map(p => (
              <option key={p.unitId} value={p.unitId}>
                {p.unitName ?? `مشروع ${p.unitId}`}
                {p.unitCode ? ` (${p.unitCode})` : ""}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Projects */}
      {!filteredProjects.length ? (
        <div className="rounded-2xl border py-10 text-center" style={cStyle()}>
          <p className="text-sm" style={{ color: "var(--muted)" }}>لا توجد بيانات مالية بعد</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredProjects.map((p: MyProjectDto) => {
            const isOpen  = expanded === p.unitId;
            const hasDebt = p.debtAmount > 0;
            const closedAudits = p.audits.filter(a =>  a.isClosed || a.status === UnitAuditStatus.Closed);
            const pendingAudit = p.audits.find(a   => !a.isClosed && a.status !== UnitAuditStatus.Closed);
            const totalExp     = p.expenses.reduce((s, f) => s + f.amount, 0);
            const totalShare   = p.expenses.reduce((s, f) => s + f.shareholderShareAmount, 0);

            return (
              <div key={p.unitId} className={`rounded-2xl border overflow-hidden ${isOpen ? "print-allow-break" : ""}`} style={cStyle()}>
                {/* header */}
                <div className="flex items-center gap-4 px-5 py-4 cursor-pointer"
                  style={{ background: isOpen ? "rgba(99,102,241,.04)" : "transparent" }}
                  onMouseEnter={e => { if (!isOpen) e.currentTarget.style.background = "rgba(128,128,128,.04)"; }}
                  onMouseLeave={e => { if (!isOpen) e.currentTarget.style.background = "transparent"; }}
                  onClick={() => setExpanded(prev => prev === p.unitId ? null : p.unitId)}>
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-bold shrink-0 no-print"
                    style={{ background: "linear-gradient(135deg,#6366f1,#7c3aed)" }}>
                    {(p.unitName ?? "؟")[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm" style={{ color: "var(--foreground)" }}>
                      {p.unitName ?? `مشروع ${p.unitId}`}
                      {p.unitCode && (
                        <span className="text-xs font-normal mr-1.5" style={{ color: "var(--muted)" }}>
                          ({p.unitCode})
                        </span>
                      )}
                    </p>
                    <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>
                      {p.sharesCount} سهم — {p.sharePercentage?.toFixed(4).replace(/\.?0+$/, '')}%
                    </p>
                  </div>
                  <div className="hidden sm:flex items-center gap-5 shrink-0">
                    {[
                      { label: "المطلوب",  value: p.owedAmount,   clr: "#ef4444" },
                      { label: "المسدَّد", value: p.paidAmount,   clr: "#10b981" },
                      { label: "الدين",    value: p.debtAmount,   clr: hasDebt ? "#f59e0b" : "#10b981" },
                      ...(p.creditBalance > 0.009 ? [{ label: "رصيدي", value: p.creditBalance, clr: "#0ea5e9" }] : []),
                    ].map(({ label, value, clr }) => (
                      <div key={label} className="text-center">
                        <p className="text-[11px] mb-1" style={{ color: "var(--muted)" }}>{label}</p>
                        <p className="text-sm font-bold" style={{ color: clr }}>{formatCurrency(value)}</p>
                      </div>
                    ))}
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full shrink-0"
                    style={hasDebt
                      ? { background: "rgba(245,158,11,.1)", color: "#f59e0b" }
                      : { background: "rgba(16,185,129,.1)",  color: "#10b981" }}>
                    {hasDebt ? "لديك دين" : "مسدَّد ✓"}
                  </span>
                  {isOpen
                    ? <ChevronUp   className="w-4 h-4 shrink-0" style={{ color: "var(--muted)" }} />
                    : <ChevronDown className="w-4 h-4 shrink-0" style={{ color: "var(--muted)" }} />}
                </div>

                {/* expanded */}
                {isOpen && (
                  <div className="border-t px-5 pb-5 pt-3 space-y-4" style={{ borderColor: "var(--card-border)" }}>

                    {/* كروت الملخص */}
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { label: "إجمالي التكلفة",    value: p.owedAmount,   clr: "#ef4444" },
                        { label: "حصتي من المصاريف",  value: totalShare,     clr: "#6366f1" },
                        { label: "دفعت",              value: p.paidAmount,   clr: "#10b981" },
                        { label: "الدين المتبقي",     value: p.debtAmount,   clr: hasDebt ? "#f59e0b" : "#10b981" },
                      ].map(({ label, value, clr }) => (
                        <div key={label} className="rounded-xl p-3 overflow-hidden" style={{ background: `${clr}10` }}>
                          <p className="text-[11px] font-medium mb-1" style={{ color: "var(--muted)" }}>{label}</p>
                          <p className="text-sm font-bold break-all" style={{ color: clr }}>{formatCurrency(value)}</p>
                        </div>
                      ))}
                    </div>

                    {/* الجرد المفتوح */}
                    {pendingAudit && (
                      <div className="rounded-xl border overflow-hidden"
                        style={{ borderColor: "rgba(245,158,11,.3)" }}>
                        <div className="px-3 py-2.5 flex items-center justify-between"
                          style={{ background: "rgba(245,158,11,.07)" }}>
                          <span className="text-[11px] font-semibold flex items-center gap-1.5" style={{ color: "#f59e0b" }}>
                            <BookOpen className="w-3.5 h-3.5" />
                            ⏳ {pendingAudit.auditName} — جاري الآن
                          </span>
                          <span className="text-[10px]" style={{ color: "var(--muted)" }}>
                            من {formatDate(pendingAudit.fromDate)}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4"
                          style={{ borderTop: "1px solid rgba(245,158,11,.2)" }}>
                          {[
                            { label: "إجمالي المصاريف",      value: pendingAudit.totalAuditExpenses,                                    clr: "#ef4444" },
                            { label: "نصيبي (قبل الإدارة)",  value: pendingAudit.shareholderAuditBaseShare ?? pendingAudit.shareholderAuditShareBeforeManagement,                 clr: "#6366f1", nullable: true },
                            { label: "نصيبي (بعد الإدارة)",  value: pendingAudit.shareholderAuditShareAfterManagement ?? pendingAudit.shareholderAuditShare, clr: "#f59e0b" },
                            { label: "دفعت",                  value: pendingAudit.shareholderAuditPaid,                                  clr: "#10b981" },
                          ].map(({ label, value, clr, nullable }, i) => (
                            <div key={label} className="p-2 text-center overflow-hidden"
                              style={{ borderRight: i > 0 ? "1px solid rgba(245,158,11,.15)" : "none" }}>
                              <p className="text-[10px]" style={{ color: "var(--muted)" }}>{label}</p>
                              <p className="text-xs font-bold break-all" style={{ color: clr }}>
                                {nullable && value == null ? "—" : formatCurrency(value as number)}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* الجرود المقفولة */}
                    {closedAudits.length > 0 && (
                      <div className="rounded-xl overflow-hidden border" style={{ borderColor: "var(--card-border)" }}>
                        <div className="px-3 py-2 text-[11px] font-semibold"
                          style={{ background: "rgba(99,102,241,.06)", color: "#6366f1" }}>
                          تفصيل الجرود المقفولة
                        </div>
                        <div className="overflow-x-auto">
                        <table className="w-full text-xs" style={{ minWidth: 340 }}>
                          <thead>
                            <tr style={{ borderBottom: "1px solid var(--card-border)", background: "rgba(128,128,128,.03)" }}>
                              {["الجرد", "الفترة", "نصيبي (قبل الإدارة)", "نصيبي (بعد الإدارة)", "دفعت", "متبقي"].map((h, i) => (
                                <th key={h} style={{ padding: "6px 10px", color: "var(--muted)", fontWeight: 600, textAlign: i === 0 ? "right" : "center", fontSize: 10, whiteSpace: "nowrap" }}>{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {closedAudits
                              .sort((a, b) => new Date(a.fromDate).getTime() - new Date(b.fromDate).getTime())
                              .map(a => {
                                const debt = a.shareholderAuditDebt ?? Math.max(0, a.shareholderAuditShare - a.shareholderAuditPaid);
                                const beforeMgmt = a.shareholderAuditBaseShare ?? a.shareholderAuditShareBeforeManagement;
                                const afterMgmt  = a.shareholderAuditShareAfterManagement ?? a.shareholderAuditShare;
                                return (
                                  <tr key={a.auditId} style={{ borderBottom: "1px solid var(--card-border)" }}>
                                    <td style={{ padding: "8px 10px", color: "var(--foreground)", fontWeight: 600, whiteSpace: "nowrap" }}>{a.auditName}</td>
                                    <td style={{ padding: "8px 10px", color: "var(--muted)", textAlign: "center", whiteSpace: "nowrap" }}>
                                      {formatDate(a.fromDate)}{a.toDate ? ` — ${formatDate(a.toDate)}` : ""}
                                    </td>
                                    <td style={{ padding: "8px 10px", fontWeight: 700, color: "#6366f1", textAlign: "center", whiteSpace: "nowrap" }}>
                                      {beforeMgmt != null ? formatCurrency(beforeMgmt) : "—"}
                                    </td>
                                    <td style={{ padding: "8px 10px", fontWeight: 700, color: "#ef4444", textAlign: "center", whiteSpace: "nowrap" }}>
                                      {formatCurrency(afterMgmt)}
                                    </td>
                                    <td style={{ padding: "8px 10px", fontWeight: 700, color: "#10b981", textAlign: "center", whiteSpace: "nowrap" }}>
                                      {formatCurrency(a.shareholderAuditPaid)}
                                    </td>
                                    <td style={{ padding: "8px 10px", fontWeight: 700, textAlign: "center", whiteSpace: "nowrap",
                                      color: debt > 0 ? "#f59e0b" : "#10b981" }}>
                                      {debt > 0 ? formatCurrency(debt) : "✓ مسدَّد"}
                                    </td>
                                  </tr>
                                );
                              })}
                          </tbody>
                        </table>
                        </div>
                      </div>
                    )}

                    {/* جدول المصاريف */}
                    {(() => {
                      const q = (expSearch[p.unitId] ?? "").toLowerCase();
                      const filtered = q
                        ? p.expenses.filter(f =>
                            (f.description ?? "").toLowerCase().includes(q) ||
                            (f.auditName   ?? "").toLowerCase().includes(q) ||
                            (f.category    ?? "").toLowerCase().includes(q) ||
                            (f.notes       ?? "").toLowerCase().includes(q)
                          )
                        : p.expenses;
                      const filteredExp   = filtered.reduce((s, f) => s + f.amount, 0);
                      const filteredShare = filtered.reduce((s, f) => s + f.shareholderShareAmount, 0);

                      return (
                    <div className="rounded-xl overflow-hidden border" style={{ borderColor: "var(--card-border)" }}>
                      {/* header */}
                      <div className="px-3 py-2.5 flex items-center justify-between flex-wrap gap-2"
                        style={{ background: "rgba(239,68,68,.05)", borderBottom: "1px solid var(--card-border)" }}>
                        <div className="flex items-center gap-2">
                          <FileText className="w-3.5 h-3.5" style={{ color: "#ef4444" }} />
                          <span className="text-[11px] font-semibold" style={{ color: "#ef4444" }}>
                            مصاريف {p.unitName ?? `مشروع ${p.unitId}`}
                          </span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded-full"
                            style={{ background: "rgba(239,68,68,.1)", color: "#ef4444" }}>
                            {filtered.length}{q ? `/${p.expenses.length}` : ""} بند
                          </span>
                        </div>
                        <span className="text-xs font-bold" style={{ color: "#ef4444" }}>
                          {formatCurrency(filteredExp)}
                        </span>
                      </div>

                      {/* بحث */}
                      <div className="px-3 py-2 border-b no-print" style={{ borderColor: "var(--card-border)" }}>
                        <div className="relative">
                          <input
                            value={expSearch[p.unitId] ?? ""}
                            onChange={e => setExpSearch(prev => ({ ...prev, [p.unitId]: e.target.value }))}
                            placeholder="بحث في المصاريف..."
                            className="w-full px-3 py-1.5 rounded-lg text-xs border focus:outline-none"
                            style={{ ...iStyle() }}
                          />
                          {expSearch[p.unitId] && (
                            <button
                              onClick={() => setExpSearch(prev => ({ ...prev, [p.unitId]: "" }))}
                              className="absolute left-2 top-1/2 -translate-y-1/2 text-xs"
                              style={{ color: "var(--muted)" }}>✕</button>
                          )}
                        </div>
                      </div>

                      {filtered.length === 0 ? (
                        <p className="text-xs text-center py-4" style={{ color: "var(--muted)" }}>
                          {q ? "لا توجد نتائج" : "لا توجد مصاريف مسجلة"}
                        </p>
                      ) : (
                        <div className="overflow-x-auto">
                        <table className="w-full text-xs" style={{ minWidth: 380 }}>
                          <thead>
                            <tr style={{ borderBottom: "1px solid var(--card-border)", background: "rgba(128,128,128,.03)" }}>
                              {["م", "التاريخ", "البند", "الجرد", "إجمالي البند", "نصيبي"].map((h, i) => (
                                <th key={h} style={{
                                  padding: "5px 10px", color: "var(--muted)", fontWeight: 600,
                                  textAlign: i === 0 ? "center" : i >= 4 ? "left" : "right", fontSize: 10,
                                }}>{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {filtered.map((f, i) => {
                              const rawDate = f.date ?? "";
                              const dateStr = rawDate && !rawDate.startsWith("0001") ? formatDate(rawDate) : "—";
                              return (
                                <tr key={`${f.id}-${i}`} style={{ borderBottom: "1px solid var(--card-border)" }}
                                  onMouseEnter={e => e.currentTarget.style.background = "rgba(128,128,128,.04)"}
                                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                                  <td style={{ padding: "7px 10px", color: "var(--muted)", textAlign: "center" }}>{i + 1}</td>
                                  <td style={{ padding: "7px 10px", color: "var(--foreground)", whiteSpace: "nowrap" }}>{dateStr}</td>
                                  <td style={{ padding: "7px 10px", color: "var(--foreground)" }}>
                                    {f.description || "—"}
                                    {f.isManagementFee && (
                                      <span className="mr-1 text-[9px] px-1 py-0.5 rounded"
                                        style={{ background: "rgba(99,102,241,.1)", color: "#6366f1" }}>
                                        أتعاب إدارة
                                      </span>
                                    )}
                                    {f.notes && (
                                      <p className="text-[10px] mt-0.5 flex items-center gap-1" style={{ color: "var(--muted)", fontStyle: "italic" }}>
                                        📝 {f.notes}
                                      </p>
                                    )}
                                  </td>
                                  <td style={{ padding: "7px 10px", color: "var(--muted)", fontSize: 10 }}>
                                    {f.auditName ?? "—"}
                                  </td>
                                  <td style={{ padding: "7px 10px", fontWeight: 700, color: "#ef4444", textAlign: "left", direction: "ltr", whiteSpace: "nowrap" }}>
                                    {formatCurrency(f.amount)}
                                  </td>
                                  <td style={{ padding: "7px 10px", fontWeight: 700, color: "#6366f1", textAlign: "left", direction: "ltr", whiteSpace: "nowrap" }}>
                                    {formatCurrency(f.shareholderShareAmount)}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                          <tfoot>
                            <tr style={{ borderTop: "2px solid var(--card-border)", background: "rgba(239,68,68,.04)" }}>
                              <td colSpan={4} style={{ padding: "7px 10px", fontWeight: 700, textAlign: "right", color: "var(--foreground)", fontSize: 11 }}>
                                الإجمالي
                              </td>
                              <td style={{ padding: "7px 10px", fontWeight: 800, color: "#ef4444", textAlign: "left", direction: "ltr", whiteSpace: "nowrap" }}>
                                {formatCurrency(filteredExp)}
                              </td>
                              <td style={{ padding: "7px 10px", fontWeight: 800, color: "#6366f1", textAlign: "left", direction: "ltr", whiteSpace: "nowrap" }}>
                                {formatCurrency(filteredShare)}
                              </td>
                            </tr>
                          </tfoot>
                        </table>
                        </div>
                      )}
                    </div>
                      );
                    })()}

                    {/* ── جدول الإيرادات (السدادات) ── */}
                    {(() => {
                      const projPay = paymentsData?.projects?.find(pp => pp.unitId === p.unitId);
                      const payments = projPay?.payments ?? null;
                      const totalPaid = projPay?.totalPaid ?? p.paidAmount;
                      return (
                    <div className="rounded-xl overflow-hidden border" style={{ borderColor: "var(--card-border)" }}>
                      <div className="px-3 py-2.5 flex items-center justify-between"
                        style={{ background: "rgba(16,185,129,.05)", borderBottom: "1px solid var(--card-border)" }}>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-semibold" style={{ color: "#10b981" }}>
                            💰 سجل السدادات
                          </span>
                          {payments && payments.length > 0 && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded-full"
                              style={{ background: "rgba(16,185,129,.1)", color: "#10b981" }}>
                              {payments.length} دفعة
                            </span>
                          )}
                        </div>
                        <span className="text-xs font-bold" style={{ color: "#10b981" }}>
                          {formatCurrency(totalPaid)}
                        </span>
                      </div>

                      {!payments || payments.length === 0 ? (
                        <div className="py-6 text-center">
                          <p className="text-xs" style={{ color: "var(--muted)" }}>
                            {payments === null
                              ? "⏳ قيد الإضافة من الباك"
                              : "لا توجد سدادات مسجلة"}
                          </p>
                        </div>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-xs" style={{ minWidth: 380 }}>
                            <thead>
                              <tr style={{ borderBottom: "1px solid var(--card-border)", background: "rgba(128,128,128,.03)" }}>
                                {["م", "التاريخ", "البند", "الجرد", "السداد"].map((h, i) => (
                                  <th key={h} style={{
                                    padding: "5px 10px", color: "var(--muted)", fontWeight: 600,
                                    textAlign: i === 0 ? "center" : i === 4 ? "left" : "right", fontSize: 10,
                                  }}>{h}</th>
                                ))}
                              </tr>
                            </thead>
                            <tbody>
                              {payments.map((pay, i) => {
                                const rawDate = pay.date ?? "";
                                const dateStr = rawDate && !rawDate.startsWith("0001") ? formatDate(rawDate) : "—";
                                return (
                                  <tr key={pay.id} style={{ borderBottom: "1px solid var(--card-border)" }}
                                    onMouseEnter={e => e.currentTarget.style.background = "rgba(128,128,128,.04)"}
                                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                                    <td style={{ padding: "7px 10px", color: "var(--muted)", textAlign: "center" }}>{i + 1}</td>
                                    <td style={{ padding: "7px 10px", color: "var(--foreground)", whiteSpace: "nowrap" }}>{dateStr}</td>
                                    <td style={{ padding: "7px 10px", color: "var(--foreground)" }}>
                                      {pay.description || "سداد"}
                                      {pay.notes && (
                                        <p className="text-[10px] mt-0.5" style={{ color: "var(--muted)", fontStyle: "italic" }}>
                                          📝 {pay.notes}
                                        </p>
                                      )}
                                    </td>
                                    <td style={{ padding: "7px 10px", color: "var(--muted)", fontSize: 10 }}>{pay.auditName ?? "—"}</td>
                                    <td style={{ padding: "7px 10px", fontWeight: 700, color: "#10b981", textAlign: "left", direction: "ltr", whiteSpace: "nowrap" }}>
                                      {formatCurrency(pay.amount)}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                            <tfoot>
                              <tr style={{ borderTop: "2px solid var(--card-border)", background: "rgba(16,185,129,.04)" }}>
                                <td colSpan={4} style={{ padding: "7px 10px", fontWeight: 700, textAlign: "right", color: "var(--foreground)", fontSize: 11 }}>
                                  إجمالي السدادات
                                </td>
                                <td style={{ padding: "7px 10px", fontWeight: 800, color: "#10b981", textAlign: "left", direction: "ltr", whiteSpace: "nowrap" }}>
                                  {formatCurrency(totalPaid)}
                                </td>
                              </tr>
                            </tfoot>
                          </table>
                        </div>
                      )}
                    </div>
                      );
                    })()}

                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </DashboardShell>
  );
}
