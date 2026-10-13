"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Save, Building2, DollarSign, Layers, AlertCircle } from "lucide-react";
import DashboardShell from "@/app/components/layout/DashboardShell";
import { Skeleton } from "@/app/components/ui/Skeleton";
import { api } from "@/app/lib/api";
import { UpdateUnitDto, UnitDto } from "@/app/lib/types";

function iStyle(): React.CSSProperties {
  return { background:"var(--input-bg)", borderColor:"var(--input-border)", color:"var(--foreground)" };
}

function Section({ title, icon: Icon, children }: {
  title: string; icon: React.ElementType; children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl p-5 border" style={{ background:"var(--card)", borderColor:"var(--card-border)" }}>
      <div className="flex items-center gap-2 mb-4 pb-3 border-b" style={{ borderColor:"var(--card-border)" }}>
        <div className="p-1.5 rounded-lg" style={{ background:"rgba(99,102,241,.1)" }}>
          <Icon className="w-4 h-4" style={{ color:"#6366f1" }} />
        </div>
        <h3 className="text-sm font-semibold" style={{ color:"var(--foreground)" }}>{title}</h3>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {children}
      </div>
    </div>
  );
}

function Field({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) {
  return (
    <div className={full ? "sm:col-span-2" : ""}>
      <label className="block text-xs font-semibold mb-1.5" style={{ color:"var(--muted)" }}>{label}</label>
      {children}
    </div>
  );
}

const LAND_SHARE_SOURCE_KEYS = [
  "purchasePrice",
  "commission",
  "legalContractCosts",
  "realEstateRegExpenses",
  "demolitionPermit",
  "buildingPermit",
] as const;

export default function ProjectEditPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const [unitId, setUnitId]   = useState<number | null>(null);
  const [unit,   setUnit]     = useState<UnitDto | null>(null);
  const [form,   setForm]     = useState<UpdateUnitDto>({});
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);
  const [error,    setError]    = useState("");

  // كارت الشقق والطوابق
  const [aptFloors,    setAptFloors]    = useState("");
  const [aptPerFloor,  setAptPerFloor]  = useState("");
  const [aptTotal,     setAptTotal]     = useState("");
  const [aptSending,   setAptSending]   = useState(false);
  const [aptSent,      setAptSent]      = useState(false);
  const [aptError,     setAptError]     = useState("");

  useEffect(() => {
    params.then(({ id }: { id: string }) => {
      const n = parseInt(id);
      setUnitId(n);
      api.units.get(n).then((u) => {
        setUnit(u);
        setForm({
          name:               u.name,
          description:        u.description,
          address:            u.address,
          numOfShareholders:  u.numOfShareholders,
          numOfShares:        u.numOfShares,
          purchasePrice:         u.purchasePrice,
          commission:            u.commission,
          legalContractCosts:    u.legalContractCosts,
          realEstateRegExpenses: u.realEstateRegExpenses,
          demolitionPermit:      u.demolitionPermit,
          buildingPermit:        u.buildingPermit,
        });
        // لو الشقق والطوابق موجودة — اعرضها للقراءة بس
        if (u.numFloors)          setAptFloors(String(u.numFloors));
        if (u.numApartmentsFloor) setAptPerFloor(String(u.numApartmentsFloor));
        if (u.totalApartments)    setAptTotal(String(u.totalApartments));
        if (u.numFloors || u.numApartmentsFloor) setAptSent(true);
      }).finally(() => setLoading(false));
    });
  }, [params]);

  function setStr(field: keyof UpdateUnitDto, val: string) {
    setForm(p => ({ ...p, [field]: val || null }));
  }
  function setNum(field: keyof UpdateUnitDto, val: string) {
    setForm(p => ({ ...p, [field]: val ? parseFloat(val) : null }));
  }
  function setInt(field: keyof UpdateUnitDto, val: string) {
    setForm(p => ({ ...p, [field]: val ? parseInt(val) : null }));
  }

  const stockRatio = useMemo(() => {
    const shares = form.numOfShares ?? 0;
    if (!shares || shares <= 0) return 0;
    return 100 / shares;
  }, [form.numOfShares]);

  const landSharePrice = useMemo(() => {
    const shares = form.numOfShares ?? 0;
    if (!shares || shares <= 0) return 0;
    const total = LAND_SHARE_SOURCE_KEYS.reduce((sum, key) => {
      const v = (form as Record<string, unknown>)[key] as number | null | undefined;
      return sum + (v ?? 0);
    }, 0);
    return total / shares;
  }, [form]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!unitId) return;
    setSaving(true); setError("");
    try {
      const payload: UpdateUnitDto = { ...form, stockRatio, landSharePrice };
      await api.units.update(unitId, payload);
      router.push(`/admin/projects/${unitId}`);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function handleSetApartments() {
    if (!unitId || !aptFloors || !aptTotal || !aptPerFloor) { setAptError("أدخل عدد الطوابق وإجمالي الشقق"); return; }
    const floors     = parseInt(aptFloors);
    const perFloor   = parseInt(aptPerFloor);
    const total      = parseInt(aptTotal);
    if (floors <= 0 || perFloor <= 0 || total <= 0) { setAptError("يجب أن تكون الأرقام أكبر من صفر"); return; }
    setAptSending(true); setAptError("");
    try {
      await api.units.setApartmentDetails(unitId, {
        numFloors: floors,
        numApartmentsFloor: perFloor,
        totalApartments: total,
      });
      setAptSent(true);
      // حدّث الوحدة
      const updated = await api.units.get(unitId).catch(() => null);
      if (updated) setUnit(updated);
    } catch (err) {
      setAptError((err as Error).message);
    } finally {
      setAptSending(false);
    }
  }

  if (loading) {
    return (
      <DashboardShell title="تعديل المشروع">
        <div className="space-y-4">
          <Skeleton className="h-10 w-40" />
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      </DashboardShell>
    );
  }

  const inputCls   = "w-full px-3.5 py-2.5 rounded-xl text-sm border focus:outline-none transition-all";
  const readOnlyCls = inputCls + " opacity-70 cursor-not-allowed";
  const readOnlyStyle: React.CSSProperties = { ...iStyle(), background: "var(--card-border)" };

  const totalApts = aptSent && unit?.totalApartments ? unit.totalApartments : parseInt(aptTotal || "0") || 0;

  return (
    <DashboardShell title="تعديل المشروع">
      <div className="mb-5">
        <Link href={`/admin/projects/${unitId}`}
          className="flex items-center gap-1.5 text-sm w-fit transition-colors"
          style={{ color:"var(--muted)" }}>
          <ArrowRight className="w-4 h-4" />
          العودة للمشروع
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">

        {/* ── Basic info ── */}
        <Section title="المعلومات الأساسية" icon={Building2}>
          <Field label="الاسم" full>
            <input type="text" value={form.name ?? ""} onChange={e => setStr("name", e.target.value)}
              className={inputCls} style={iStyle()} />
          </Field>
          <Field label="الكود / الرمز">
            <input type="text" placeholder="— غير قابل للتعديل —" disabled
              className={inputCls + " opacity-40 cursor-not-allowed"} style={iStyle()} />
          </Field>
          <Field label="العنوان">
            <input type="text" value={form.address ?? ""} onChange={e => setStr("address", e.target.value)}
              className={inputCls} style={iStyle()} />
          </Field>
          <Field label="الوصف">
            <input type="text" value={form.description ?? ""} onChange={e => setStr("description", e.target.value)}
              className={inputCls} style={iStyle()} />
          </Field>
          <Field label="عدد الأسهم الإجمالي">
            <input type="number" min={0} value={form.numOfShares ?? ""}
              onChange={e => setInt("numOfShares", e.target.value)}
              className={inputCls} style={iStyle()} />
          </Field>
          <Field label="عدد المساهمين">
            <input type="number" min={0} value={form.numOfShareholders ?? ""}
              onChange={e => setInt("numOfShareholders", e.target.value)}
              className={inputCls} style={iStyle()} />
          </Field>
          <Field label="نسبة السهم (%)">
            <input type="text" readOnly disabled
              value={stockRatio ? `${stockRatio.toFixed(2)}%` : "—"}
              className={readOnlyCls} style={readOnlyStyle} />
          </Field>
        </Section>

        {/* ── Financial info ── */}
        <Section title="بيانات الأرض" icon={DollarSign}>
          {[
            { key:"purchasePrice",         label:"سعر الشراء" },
            { key:"commission",            label:"العمولة" },
            { key:"legalContractCosts",    label:"تكاليف التعاقد القانوني" },
            { key:"realEstateRegExpenses", label:"مصاريف التسجيل العقاري" },
            { key:"demolitionPermit",      label:"تصريح الهدم" },
            { key:"buildingPermit",        label:"تصريح البناء" },
          ].map(({ key, label }) => (
            <Field key={key} label={label}>
              <input type="number" min={0} step="0.01"
                value={(form as Record<string, unknown>)[key] as number ?? ""}
                onChange={e => setNum(key as keyof UpdateUnitDto, e.target.value)}
                className={inputCls} style={iStyle()} placeholder="0.00" />
            </Field>
          ))}
          <Field label="سعر سهم الأرض">
            <input type="text" readOnly disabled
              value={landSharePrice ? landSharePrice.toFixed(2) : "0.00"}
              className={readOnlyCls} style={readOnlyStyle} />
          </Field>
        </Section>

        {error && (
          <p className="text-xs px-4 py-3 rounded-xl"
            style={{ background:"rgba(239,68,68,.1)", color:"#ef4444", border:"1px solid rgba(239,68,68,.25)" }}>
            {error}
          </p>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <button type="submit" disabled={saving}
            className="flex items-center gap-2 text-white text-sm font-semibold px-5 py-2.5 rounded-xl disabled:opacity-60"
            style={{ background:"linear-gradient(135deg,#6366f1,#7c3aed)" }}>
            <Save className="w-4 h-4" />
            {saving ? "جاري الحفظ..." : "حفظ التعديلات"}
          </button>
          <Link href={`/admin/projects/${unitId}`}
            className="px-5 py-2.5 rounded-xl text-sm font-medium border transition-colors"
            style={{ background:"var(--card)", borderColor:"var(--card-border)", color:"var(--foreground)" }}>
            إلغاء
          </Link>
        </div>
      </form>

      {/* ── كارت الشقق والطوابق (منفصل — يُرسل مرة واحدة) ── */}
      <div className="mt-6 max-w-2xl rounded-2xl p-5 border" style={{ background:"var(--card)", borderColor:"var(--card-border)" }}>
        <div className="flex items-center gap-2 mb-4 pb-3 border-b" style={{ borderColor:"var(--card-border)" }}>
          <div className="p-1.5 rounded-lg" style={{ background:"rgba(99,102,241,.1)" }}>
            <Layers className="w-4 h-4" style={{ color:"#6366f1" }} />
          </div>
          <h3 className="text-sm font-semibold" style={{ color:"var(--foreground)" }}>الشقق والطوابق</h3>
          {aptSent && (
            <span className="text-[11px] px-2 py-0.5 rounded-full font-semibold mr-auto"
              style={{ background:"rgba(99,102,241,.1)", color:"#6366f1" }}>
              ✓ تم الإعداد
            </span>
          )}
        </div>

        {aptSent ? (
          /* عرض للقراءة فقط بعد الإرسال */
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "عدد الطوابق",   value: unit?.numFloors          ?? aptFloors   },
              { label: "شقق لكل طابق", value: unit?.numApartmentsFloor ?? aptPerFloor  },
              { label: "إجمالي الشقق",  value: unit?.totalApartments    ?? totalApts   },
            ].map(({ label, value }) => (
              <div key={label} className="rounded-xl p-3 text-center" style={{ background:"rgba(99,102,241,.08)" }}>
                <p className="text-[11px] mb-1" style={{ color:"var(--muted)" }}>{label}</p>
                <p className="text-base font-bold" style={{ color:"#6366f1" }}>{value || "—"}</p>
              </div>
            ))}
          </div>
        ) : (
          /* إدخال — يُرسل مرة واحدة */
          <>
            <p className="text-xs mb-4" style={{ color:"var(--muted)" }}>
              بعد الإرسال لن تتمكن من التعديل من هنا — الشقق ستُولَّد تلقائياً.
            </p>

            {/* الحقول الثلاثة */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color:"var(--muted)" }}>
                  عدد الطوابق <span className="text-red-400">*</span>
                </label>
                <input
                  type="number" min={1} value={aptFloors}
                  onChange={e => {
                    const floors = e.target.value;
                    setAptFloors(floors);
                    // إذا الإجمالي موجود احسب شقق/طابق
                    if (aptTotal && floors) {
                      const calc = Math.round(parseInt(aptTotal) / parseInt(floors));
                      setAptPerFloor(calc > 0 ? String(calc) : "");
                    }
                  }}
                  placeholder="مثال: 5"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm border focus:outline-none"
                  style={iStyle()}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color:"var(--muted)" }}>
                  إجمالي الشقق <span className="text-red-400">*</span>
                </label>
                <input
                  type="number" min={1} value={aptTotal}
                  onChange={e => {
                    const total = e.target.value;
                    setAptTotal(total);
                    // احسب شقق/طابق تلقائياً لو الطوابق موجودة
                    if (aptFloors && total) {
                      const calc = Math.round(parseInt(total) / parseInt(aptFloors));
                      setAptPerFloor(calc > 0 ? String(calc) : "");
                    }
                  }}
                  placeholder="مثال: 20"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm border focus:outline-none"
                  style={iStyle()}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color:"var(--muted)" }}>
                  شقق لكل طابق
                </label>
                <input
                  type="number" min={1} value={aptPerFloor} readOnly
                  placeholder="يُحسب تلقائياً"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm border focus:outline-none opacity-70 cursor-not-allowed"
                  style={{ ...iStyle(), background:"var(--card-border)" }}
                />
              </div>
            </div>

           

            {aptError && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl mb-4 text-xs"
                style={{ background:"rgba(239,68,68,.1)", color:"#ef4444", border:"1px solid rgba(239,68,68,.2)" }}>
                <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {aptError}
              </div>
            )}

            <button
              onClick={handleSetApartments}
              disabled={aptSending || !aptFloors || !aptTotal || !aptPerFloor}
              className="flex items-center gap-2 text-white text-sm font-semibold px-5 py-2.5 rounded-xl disabled:opacity-60"
              style={{ background:"linear-gradient(135deg,#6366f1,#7c3aed)" }}>
              <Layers className="w-4 h-4" />
              {aptSending ? "جاري الإعداد..." : "إعداد الشقق والطوابق"}
            </button>
          </>
        )}
      </div>
    </DashboardShell>
  );
}
