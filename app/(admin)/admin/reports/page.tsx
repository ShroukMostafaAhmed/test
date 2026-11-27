"use client";

import { useState, useCallback, useMemo } from "react";
import { RefreshCw, Printer, AlertCircle, Calendar, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import DashboardShell from "@/app/components/layout/DashboardShell";
import PageHeader from "@/app/components/ui/PageHeader";
import { api } from "@/app/lib/api";
import { FinancialStatementDto } from "@/app/lib/types";
import { formatCurrency, formatDate } from "@/app/lib/utils";

function cStyle(): React.CSSProperties {
  return { background: "var(--card)", border: "1px solid var(--card-border)" };
}
function iStyle(): React.CSSProperties {
  return { background: "var(--input-bg)", borderColor: "var(--input-border)", color: "var(--foreground)" };
}
const ic = "px-3 py-2 rounded-xl text-sm border focus:outline-none";

function today(): string { return new Date().toISOString().split("T")[0]; }
function firstOfMonth(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
}

export default function AdminReportsPage() {
  const [fromDate, setFromDate] = useState(firstOfMonth());
  const [toDate,   setToDate]   = useState(today());

  const [raw,     setRaw]     = useState<FinancialStatementDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");
  const [loaded,  setLoaded]  = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const d = await api.reports.financialStatement();
      setRaw(Array.isArray(d) ? d : []);
      setLoaded(true);
    } catch (err) { setError((err as Error).message); }
    finally { setLoading(false); }
  }, []);

  /* فلترة actionsHistory بالتاريخ */
  const data = useMemo((): FinancialStatementDto[] => {
    if (!raw.length) return raw;
    const from = new Date(fromDate).getTime();
    const to   = new Date(toDate + "T23:59:59").getTime();
    return raw.map(r => ({
      ...r,
      actionsHistory: r.actionsHistory.filter(a => {
        if (!a.date || a.date.startsWith("0001")) return true;
        const t = new Date(a.date).getTime();
        return t >= from && t <= to;
      }),
    })).filter(r => r.actionsHistory.length > 0);
  }, [raw, fromDate, toDate]);

  /* لكل مشروع: إجمالي الأرض من totals + المصاريف التشغيلية من actionsHistory */
  const unitReports = useMemo(() => data.map(r => {
    const revenues        = r.actionsHistory.filter(a => a.category === "Revenue");
    const opExpenses      = r.actionsHistory.filter(a => a.category === "Expense");
    // إجمالي الأرض = totals.totalBaseCosts
    const bd = r.expensesBreakdown;
    const landTotal = bd
      ? (bd.purchasePrice         ?? 0)
      + (bd.commission            ?? 0)
      + (bd.legalContractCosts    ?? 0)
      + (bd.realEstateRegExpenses ?? 0)
      + (bd.demolitionPermit      ?? 0)
      + (bd.buildingPermit        ?? 0)
      : (r.totals?.totalBaseCosts ?? 0);
    // إجمالي المصاريف التشغيلية = expensesBreakdown.totalExpenses (التشغيلي لوحده بدون الأرض)
    // fallback: totals.totalOperationalExpenses ثم actionsHistory
    const totalExpHistory = bd?.totalExpenses
      ?? r.totals?.totalOperationalExpenses
      ?? opExpenses.reduce((s, a) => s + a.amount, 0);
    const totalRev        = revenues.reduce((s, a) => s + a.amount, 0);
    const totalExp        = landTotal + totalExpHistory;
    return { r, opExpenses, revenues, totalExpHistory, totalRev, landTotal, totalExp };
  }).filter(u => u.totalExp > 0 || u.totalRev > 0), [data]);

  const grandExp = unitReports.reduce((s, u) => s + u.totalExp, 0);
  const grandRev = unitReports.reduce((s, u) => s + u.totalRev, 0);
  const grandNet = grandRev - grandExp;

  return (
    <DashboardShell title="التقارير المالية" printName={loaded ? `الفترة: ${fromDate} — ${toDate}` : undefined}>
      <PageHeader
        title="التقارير المالية"
        subtitle="مقارنة المصروفات والإيرادات لكل مشروع في فترة زمنية"
        actions={
          <button onClick={() => window.print()}
            className="flex items-center gap-2 text-sm font-semibold px-4 py-2 rounded-xl text-white no-print"
            style={{ background: "linear-gradient(135deg,#6366f1,#7c3aed)" }}>
            <Printer className="w-4 h-4" /> طباعة
          </button>
        }
      />

      {/* فيلتر التاريخ */}
      <div className="flex flex-wrap items-end gap-3 mb-5 no-print p-4 rounded-2xl" style={cStyle()}>
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4" style={{ color: "var(--muted)" }} />
          <span className="text-sm font-semibold" style={{ color: "var(--foreground)" }}>الفترة</span>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs font-medium" style={{ color: "var(--muted)" }}>من</label>
          <input type="date" value={fromDate} onChange={e => setFromDate(e.target.value)}
            className={ic} style={{ ...iStyle(), width: 160 }} />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs font-medium" style={{ color: "var(--muted)" }}>إلى</label>
          <input type="date" value={toDate} onChange={e => setToDate(e.target.value)}
            className={ic} style={{ ...iStyle(), width: 160 }} />
        </div>
        <button onClick={load} disabled={loading}
          className="flex items-center gap-2 text-sm font-semibold px-5 py-2 rounded-xl text-white disabled:opacity-60"
          style={{ background: "linear-gradient(135deg,#6366f1,#7c3aed)" }}>
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          {loading ? "جاري..." : "عرض التقرير"}
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl mb-4 text-sm"
          style={{ background: "rgba(239,68,68,.1)", border: "1px solid rgba(239,68,68,.25)", color: "#ef4444" }}>
          <AlertCircle className="w-4 h-4 shrink-0" /> {error}
        </div>
      )}

      {!loaded && !loading && (
        <div className="rounded-2xl border py-16 text-center" style={cStyle()}>
          <Calendar className="w-10 h-10 mx-auto mb-3 opacity-20" style={{ color: "var(--muted)" }} />
          <p className="text-sm" style={{ color: "var(--muted)" }}>اختر الفترة واضغط "عرض التقرير"</p>
        </div>
      )}

      {loading && (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-20 rounded-2xl animate-pulse" style={{ background: "rgba(128,128,128,.1)" }} />
          ))}
        </div>
      )}

      {loaded && !loading && unitReports.length === 0 && (
        <div className="rounded-2xl border py-16 text-center" style={cStyle()}>
          <p className="text-sm" style={{ color: "var(--muted)" }}>لا توجد حركات في هذه الفترة</p>
        </div>
      )}

      {loaded && !loading && unitReports.length > 0 && (
        <>
          {/* كروت الإجمالي العام */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
            {[
              { label: "إجمالي المصروفات", value: grandExp, clr: "#ef4444", icon: TrendingDown },
              { label: "إجمالي الإيرادات", value: grandRev, clr: "#10b981", icon: TrendingUp   },
              { label: "الصافي",            value: grandNet, clr: grandNet >= 0 ? "#10b981" : "#ef4444", icon: Wallet },
            ].map(({ label, value, clr, icon: Icon }) => (
              <div key={label} className="rounded-2xl p-4 flex items-center gap-3" style={cStyle()}>
                <div className="p-2.5 rounded-xl shrink-0" style={{ background: `${clr}15` }}>
                  <Icon className="w-5 h-5" style={{ color: clr }} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium mb-0.5" style={{ color: "var(--muted)" }}>{label}</p>
                  <p className="text-base sm:text-lg font-bold break-all" style={{ color: clr }}>
                    {grandNet < 0 && label === "الصافي" ? "− " : ""}{formatCurrency(Math.abs(value))}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* ══ عرض الموبايل (< md) ══ */}
          <div className="block md:hidden space-y-4">
            {unitReports.map(({ r, opExpenses, revenues, totalExp, totalRev, landTotal, totalExpHistory }) => (
              <div key={r.unitId} className="rounded-2xl border overflow-hidden" style={cStyle()}>
                {/* اسم المشروع */}
                <div className="px-4 py-3 flex items-center justify-between"
                  style={{ background: "rgba(99,102,241,.06)" }}>
                  <span className="font-bold text-sm" style={{ color: "#6366f1" }}>
                    {r.unitName ?? `مشروع ${r.unitId}`}
                  </span>
                  <span className="text-xs font-bold" style={{ color: "#ef4444" }}>
                    {formatCurrency(totalExp)}
                  </span>
                </div>

                {/* المصروفات */}
                <div className="px-4 py-3 border-b" style={{ borderColor: "var(--card-border)", background: "rgba(239,68,68,.03)" }}>
                  <p className="text-xs font-bold mb-2" style={{ color: "#ef4444" }}>المصروفات</p>

                  {/* سطر إجمالي الأرض من totals */}
                  {landTotal > 0 && (
                    <div className="rounded-lg px-3 py-2 mb-2"
                      style={{ background: "rgba(180,83,9,.08)", border: "1px solid rgba(180,83,9,.15)" }}>
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-bold" style={{ color: "#b45309" }}>إجمالي الأرض</span>
                        <span className="text-sm font-bold" style={{ color: "#b45309" }}>
                          {formatCurrency(landTotal)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* الإيرادات */}
                <div className="px-4 py-3" style={{ background: "rgba(16,185,129,.03)" }}>
                  <p className="text-xs font-bold mb-2" style={{ color: "#10b981" }}>
                    الإيرادات — {formatCurrency(totalRev)}
                  </p>
                  {revenues.map((rev, i) => (
                    <div key={i} className="flex justify-between items-start py-1.5 border-b"
                      style={{ borderColor: "rgba(16,185,129,.1)" }}>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm" style={{ color: "var(--foreground)" }}>
                          {rev.title || rev.description}
                          {rev.relatedEntity && (
                            <span className="mr-1 font-semibold" style={{ color: "#6366f1" }}>
                              ({rev.relatedEntity})
                            </span>
                          )}
                        </p>
                        <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>
                          {rev.date && !rev.date.startsWith("0001") ? formatDate(rev.date) : ""}
                          {rev.actionTypeArabic && (
                            <span className="mr-1 px-1.5 py-0.5 rounded text-xs"
                              style={{ background: "rgba(16,185,129,.1)", color: "#10b981" }}>
                              {rev.actionTypeArabic}
                            </span>
                          )}
                        </p>
                      </div>
                      <span className="text-sm font-bold shrink-0 mr-3" style={{ color: "#10b981" }}>
                        {formatCurrency(rev.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {/* إجمالي الموبايل */}
            <div className="rounded-2xl border overflow-hidden" style={cStyle()}>
              <div className="px-4 py-3 flex justify-between border-b" style={{ borderColor: "var(--card-border)" }}>
                <span className="font-semibold text-sm" style={{ color: "var(--foreground)" }}>إجمالي المصروفات</span>
                <span className="font-bold text-sm" style={{ color: "#ef4444" }}>{formatCurrency(grandExp)}</span>
              </div>
              <div className="px-4 py-3 flex justify-between border-b" style={{ borderColor: "var(--card-border)" }}>
                <span className="font-semibold text-sm" style={{ color: "var(--foreground)" }}>إجمالي الإيرادات</span>
                <span className="font-bold text-sm" style={{ color: "#10b981" }}>{formatCurrency(grandRev)}</span>
              </div>
              <div className="px-4 py-4 flex justify-between"
                style={{ background: grandNet >= 0 ? "rgba(16,185,129,.08)" : "rgba(239,68,68,.08)" }}>
                <span className="font-bold text-base" style={{ color: "var(--foreground)" }}>الصافي</span>
                <span className="font-bold text-base" style={{ color: grandNet >= 0 ? "#10b981" : "#ef4444" }}>
                  {grandNet >= 0 ? "+ " : "− "}{formatCurrency(Math.abs(grandNet))}
                </span>
              </div>
            </div>
          </div>

          {/* ══ عرض الـ Desktop (≥ md) ══ */}
          <div className="hidden md:block rounded-2xl border overflow-hidden" style={cStyle()}>
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr>
                  <th style={{
                    padding: "10px 14px", width: "50%",
                    background: "rgba(239,68,68,.07)", color: "#ef4444",
                    fontWeight: 700, fontSize: 12, textAlign: "right",
                    borderBottom: "2px solid var(--card-border)",
                    borderLeft: "2px solid var(--card-border)",
                  }}>
                    المصروفات
                  </th>
                  <th style={{
                    padding: "10px 14px", width: "50%",
                    background: "rgba(16,185,129,.07)", color: "#10b981",
                    fontWeight: 700, fontSize: 12, textAlign: "right",
                    borderBottom: "2px solid var(--card-border)",
                  }}>
                    الإيرادات (السدادات)
                  </th>
                </tr>
              </thead>
              <tbody>
                {unitReports.map(({ r, opExpenses, revenues, totalExp, totalRev, landTotal, totalExpHistory }, idx) => {
                  // بناء صفوف عمود المصروفات: سطر الأرض أولاً ثم المصاريف التشغيلية
                  type ExpRow = { label: string; sub?: string; amount: number; isLand?: boolean };
                  const expRows: ExpRow[] = [];
                  if (landTotal > 0) {
                    expRows.push({ label: "إجمالي الأرض", amount: landTotal, isLand: true });
                  }
                  const maxRowsAll = Math.max(expRows.length, revenues.length, 1);

                  return (
                    <>
                      {/* header المشروع */}
                      <tr key={`h-${r.unitId}`} style={{
                        borderTop: idx > 0 ? "2px solid var(--card-border)" : "none",
                        background: "rgba(99,102,241,.04)",
                      }}>
                        <td style={{ padding: "8px 14px", borderLeft: "2px solid var(--card-border)" }}>
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold" style={{ color: "#6366f1" }}>
                              {r.unitName ?? `مشروع ${r.unitId}`}
                              {r.unitCode && (
                                <span className="font-normal mr-1" style={{ color: "var(--muted)" }}>
                                  ({r.unitCode})
                                </span>
                              )}
                            </span>
                            <span className="text-xs font-bold" style={{ color: "#ef4444" }}>
                              {formatCurrency(totalExp)}
                            </span>
                          </div>
                        </td>
                        <td style={{ padding: "8px 14px" }}>
                          <span className="text-xs font-bold" style={{ color: "#6366f1" }}>
                            {r.unitName ?? `مشروع ${r.unitId}`}
                          </span>
                        </td>
                      </tr>

                      {/* صفوف المصروفات + الإيرادات جنب بجنب */}
                      {Array.from({ length: maxRowsAll }).map((_, i) => {
                        const expRow = expRows[i];
                        const rev    = revenues[i];
                        return (
                          <tr key={`row-${r.unitId}-${i}`}
                            style={{ borderBottom: "1px solid var(--card-border)" }}
                            onMouseEnter={e => e.currentTarget.style.background = "rgba(128,128,128,.03)"}
                            onMouseLeave={e => e.currentTarget.style.background = "transparent"}>

                            {/* عمود المصروفات */}
                            <td style={{
                              padding: "7px 14px",
                              borderLeft: "2px solid var(--card-border)",
                              verticalAlign: "middle",
                              background: expRow?.isLand ? "rgba(180,83,9,.04)" : "transparent",
                            }}>
                              {expRow && (
                                <div className="flex items-center justify-between gap-2">
                                  <div className="min-w-0 flex-1">
                                    <p className="text-xs font-semibold" style={{
                                      color: expRow.isLand ? "#b45309" : "var(--foreground)",
                                    }}>
                                      {expRow.label}
                                    </p>
                                    {expRow.sub && (
                                      <p className="text-[10px] mt-0.5 leading-relaxed" style={{ color: "var(--muted)" }}>
                                        {expRow.sub}
                                      </p>
                                    )}
                                  </div>
                                  <span className="text-xs font-bold shrink-0 mr-2"
                                    style={{ color: expRow.isLand ? "#b45309" : "#ef4444" }}>
                                    {formatCurrency(expRow.amount)}
                                  </span>
                                </div>
                              )}
                            </td>

                            {/* عمود الإيرادات */}
                            <td style={{ padding: "7px 14px", verticalAlign: "middle" }}>
                              {rev && (
                                <div className="flex items-center justify-between">
                                  <div className="min-w-0">
                                    <p className="text-xs" style={{ color: "var(--foreground)" }}>
                                      {rev.title || rev.description}
                                      {rev.relatedEntity && (
                                        <span className="mr-1 font-semibold" style={{ color: "#6366f1" }}>
                                          ({rev.relatedEntity})
                                        </span>
                                      )}
                                    </p>
                                    <p className="text-[10px]" style={{ color: "var(--muted)" }}>
                                      {rev.date && !rev.date.startsWith("0001") ? formatDate(rev.date) : ""}
                                      {rev.actionTypeArabic && (
                                        <span className="mr-1 px-1 rounded"
                                          style={{ background: "rgba(16,185,129,.1)", color: "#10b981" }}>
                                          {rev.actionTypeArabic}
                                        </span>
                                      )}
                                    </p>
                                  </div>
                                  <span className="text-xs font-bold shrink-0 mr-2" style={{ color: "#10b981" }}>
                                    {formatCurrency(rev.amount)}
                                  </span>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}

                      {/* صف الإجماليات الفرعية */}
                      <tr key={`sub-${r.unitId}`} style={{
                        background: "rgba(128,128,128,.035)",
                        borderBottom: "1px solid var(--card-border)",
                      }}>
                        <td style={{ padding: "6px 14px", borderLeft: "2px solid var(--card-border)" }}>
                        </td>
                        <td style={{ padding: "6px 14px" }}>
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-semibold" style={{ color: "var(--muted)" }}>
                              إجمالي إيرادات {r.unitName}
                            </span>
                            <span className="text-xs font-bold" style={{ color: "#10b981" }}>
                              {formatCurrency(totalRev)}
                            </span>
                          </div>
                        </td>
                      </tr>
                    </>
                  );
                })}

                {/* صف إجمالي المصروفات والإيرادات */}
                <tr style={{ borderTop: "3px double var(--card-border)", background: "rgba(128,128,128,.05)" }}>
                  <td style={{ padding: "12px 14px", borderLeft: "2px solid var(--card-border)" }}>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold" style={{ color: "var(--foreground)" }}>إجمالي المصروفات</span>
                      <span className="text-sm font-bold" style={{ color: "#ef4444" }}>{formatCurrency(grandExp)}</span>
                    </div>
                  </td>
                  <td style={{ padding: "12px 14px" }}>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold" style={{ color: "var(--foreground)" }}>إجمالي الإيرادات</span>
                      <span className="text-sm font-bold" style={{ color: "#10b981" }}>{formatCurrency(grandRev)}</span>
                    </div>
                  </td>
                </tr>

                {/* صف الصافي */}
                <tr style={{ background: grandNet >= 0 ? "rgba(16,185,129,.08)" : "rgba(239,68,68,.08)" }}>
                  <td colSpan={2} style={{ padding: "14px 14px" }}>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold" style={{ color: "var(--foreground)" }}>
                        الصافي (الإيرادات − المصروفات)
                      </span>
                      <span className="text-base font-bold" style={{ color: grandNet >= 0 ? "#10b981" : "#ef4444" }}>
                        {grandNet >= 0 ? "+ " : "− "}{formatCurrency(Math.abs(grandNet))}
                      </span>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </>
      )}
    </DashboardShell>
  );
}
