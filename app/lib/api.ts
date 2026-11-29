import {
  ShareholderDto, CreateShareholderDto, UpdateShareholderDto,
  UnitDto, CreateUnitDto, UpdateUnitDto,
  ApartmentDto, CreateApartmentDto, UpdateApartmentDto,
  ApartmentOwnershipDto, CreateApartmentOwnershipDto, UpdateApartmentOwnershipDto,
  ShareholderUnitDto, CreateShareholderUnitDto, UpdateShareholderUnitDto,
  ShareholderFullDto,
  ShareholderContractDto, UpdateContractDto,
  FinancialCategoryDto, CreateFinancialCategoryDto, UpdateFinancialCategoryDto,
  FinancialTransactionDto, CreateFinancialTransactionDto, UpdateFinancialTransactionDto,
  FinancialSummaryDto, TransactionType,
  FinancialAuditDto, CreateFinancialAuditDto,
  FinanceDto, CreateFinanceDto, UpdateFinanceDto, FinanceType,
  ProjectFinanceSummaryDto, ShareholderFinanceReportDto,
  UnitAuditDto, CreateUnitAuditDto, UnitExpenseSummaryDto, UnitAuditStatus,
  ApartmentSaleDto, CreateApartmentSaleDto, ApartmentSaleInstallmentDto, PayInstallmentDto,
  LoginDto, LoginResponseDto,
} from "./types";
import {
  MOCK_SHAREHOLDERS, MOCK_UNITS, MOCK_APARTMENTS, MOCK_OWNERSHIPS,
} from "./mock-data";

const BASE_URL = typeof window === "undefined"
  ? "https://contributorapi.runasp.net"
  : "/api-proxy";

// عنوان الـ FormData uploads — دايماً يستخدم الـ proxy
const UPLOAD_URL = "/api-proxy";

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms));

function getAuthHeaders(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem("auth_user");
    if (!raw) return {};
    const user = JSON.parse(raw);
    if (user?.token) return { Authorization: `Bearer ${user.token}` };
  } catch { /* ignore */ }
  return {};
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
      ...options.headers,
    },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`${res.status}: ${text || path}`);
  }
  if (res.status === 204) return undefined as T;
  const text = await res.text();
  if (!text || text.trim() === "") return undefined as T;
  try {
    return JSON.parse(text) as T;
  } catch {
    return undefined as T;
  }
}

async function withFallback<T>(realFn: () => Promise<T>, mockFn: () => T): Promise<T> {
  try {
    return await realFn();
  } catch (err) {
    const msg = (err as Error).message ?? "";
    const isNetworkError = msg.includes("fetch") || msg.includes("NetworkError") || msg.includes("Failed to fetch");
    if (isNetworkError) {
      console.warn("[API] Network error, using mock data:", msg);
      await delay(150);
      return mockFn();
    }
    throw err;
  }
}

async function withAlwaysFallback<T>(realFn: () => Promise<T>, mockFn: () => T): Promise<T> {
  try {
    return await realFn();
  } catch (err) {
    console.warn("[API] Using mock data:", (err as Error).message);
    await delay(150);
    return mockFn();
  }
}
let _shareholders = [...MOCK_SHAREHOLDERS];
let _units        = [...MOCK_UNITS];
let _apartments   = [...MOCK_APARTMENTS];
let _ownerships   = [...MOCK_OWNERSHIPS];
let _shareholderUnits: ShareholderUnitDto[] = [];
let _nextId       = 100;

let MOCK_AUDITS: FinancialAuditDto[] = [
  {
    id: 1, name: "جرد 1",
    fromDate: "2026-06-01", toDate: "2026-06-30",
    openingBalance: 0,
    totalRevenue: 1_064_000, totalExpenses: 289_121,
    netResult: 774_879, closingBalance: 774_879,
    previousAuditId: null, createdAt: "2026-07-01T10:00:00Z",
  },
  {
    id: 2, name: "جرد 2",
    fromDate: "2026-07-01", toDate: "2026-07-31",
    openingBalance: 774_879,
    totalRevenue: 55_000, totalExpenses: 18_500,
    netResult: 36_500, closingBalance: 811_379,
    previousAuditId: 1, createdAt: "2026-08-01T10:00:00Z",
  },
  {
    id: 3, name: "جرد 3",
    fromDate: "2026-08-01", toDate: "2026-08-31",
    openingBalance: 811_379,
    totalRevenue: 120_000, totalExpenses: 95_000,
    netResult: 25_000, closingBalance: 836_379,
    previousAuditId: 2, createdAt: "2026-09-01T10:00:00Z",
  },
];

let MOCK_UNIT_AUDITS: UnitAuditDto[] = [
  {
    id: 1001,
    unitId: 1,
    unitName: "مشروع 1",
    name: "جرد 1",
    fromDate: "2026-07-01",
    toDate:   "2026-07-31",
    status:   1,            
    totalExpenses: 120_000,
    shareholderShares: [
      { shareholderId: 1, shareholderName: "test",  sharePercentage: 50, shareAmount: 60_000 },
      { shareholderId: 2, shareholderName: "ahmed", sharePercentage: 50, shareAmount: 60_000 },
    ],
    previousUnitAuditId: null,
    closedAt:  "2026-08-01T02:00:00Z",
    createdAt: "2026-07-01T00:00:00Z",
  },
  {
    id: 1002,
    unitId: 1,
    unitName: "مشروع 1",
    name: "جرد 2",
    fromDate: "2026-08-01",
    toDate:   "2026-08-31",
    status:   0,            
    totalExpenses: 45_000,  
    shareholderShares: [],  
    previousUnitAuditId: 1001,
    closedAt:  null,
    createdAt: "2026-08-01T00:00:00Z",
  },
];

export const api = {

  auth: {
    login: (data: LoginDto) =>
      request<LoginResponseDto>("/Auth/login", {
        method: "POST",
        body: JSON.stringify(data),
      }),
  },

  shareholders: {
    list: () => request<ShareholderDto[]>("/Shareholders"),
    get: (id: number) => request<ShareholderDto>(`/Shareholders/${id}`),
    create: (data: CreateShareholderDto) =>
      request<ShareholderDto>("/Shareholders", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: UpdateShareholderDto) =>
      request<ShareholderDto>(`/Shareholders/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) =>
      request<void>(`/Shareholders/${id}`, { method: "DELETE" }),
  },

  units: {
    list: () => request<UnitDto[]>("/Units"),
    get: (id: number) => request<UnitDto>(`/Units/${id}`),
    byShareholder: (shareholderId: number) =>
      request<ShareholderFullDto>(`/Units/by-shareholder/${shareholderId}`),
    create: (data: CreateUnitDto) =>
      request<UnitDto>("/Units", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: UpdateUnitDto) =>
      request<UnitDto>(`/Units/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) =>
      request<void>(`/Units/${id}`, { method: "DELETE" }),
    generateApartments: (unitId: number, data: { numFloors: number; numApartmentsFloor: number }) =>
      request<void>(`/Units/${unitId}/generate-apartments`, { method: "POST", body: JSON.stringify(data) }),
    setApartmentDetails: (unitId: number, data: { numFloors: number; numApartmentsFloor: number; totalApartments?: number }) =>
      request<void>(`/Units/${unitId}/setApartment-details`, { method: "POST", body: JSON.stringify(data) }),
    // إنشاء الشقق والطوابق — يُرسل مرة واحدة فقط
    setApartments: (unitId: number, data: { totalApartments: number; numFloors: number }) =>
      request<void>(`/Units/${unitId}/set-apartments`, {
        method: "POST",
        body: JSON.stringify(data),
      }),
  },

  apartments: {
    list: () => request<ApartmentDto[]>("/Apartments"),
    get: (id: number) => request<ApartmentDto>(`/Apartments/${id}`),
    byUnit: (unitId: number) => request<ApartmentDto[]>(`/Apartments/by-unit/${unitId}`),
    availableByUnit: (unitId: number) =>
      request<import("./types").AvailableApartmentDto[]>(`/Apartments/available-by-unit/${unitId}`),
    availableForShareholder: (shareholderId: number, unitId?: number) => {
      const q = unitId !== undefined ? `?unitId=${unitId}` : "";
      return request<import("./types").AvailableApartmentDto[]>(
        `/Apartments/available-for-shareholder/${shareholderId}${q}`
      );
    },
    create: (data: CreateApartmentDto) =>
      request<ApartmentDto>("/Apartments", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: UpdateApartmentDto) =>
      request<ApartmentDto>(`/Apartments/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) =>
      request<void>(`/Apartments/${id}`, { method: "DELETE" }),
  },

  ownerships: {
    list: () => request<ApartmentOwnershipDto[]>("/ApartmentOwnerships"),
    get: (id: number) => request<ApartmentOwnershipDto>(`/ApartmentOwnerships/${id}`),
    byApartment: (apartmentId: number) =>
      request<ApartmentOwnershipDto[]>(`/ApartmentOwnerships/by-apartment/${apartmentId}`),
    byShareholder: (shareholderId: number) =>
      request<ApartmentOwnershipDto[]>(`/ApartmentOwnerships/by-shareholder/${shareholderId}`),
    create: (data: CreateApartmentOwnershipDto) =>
      request<ApartmentOwnershipDto>("/ApartmentOwnerships", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: UpdateApartmentOwnershipDto) =>
      request<ApartmentOwnershipDto>(`/ApartmentOwnerships/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) =>
      request<void>(`/ApartmentOwnerships/${id}`, { method: "DELETE" }),
  },

  shareholderUnits: {
    list: () => request<ShareholderUnitDto[]>("/ShareholderUnits"),
    get: (id: number) => request<ShareholderUnitDto>(`/ShareholderUnits/${id}`),
    byUnit: (unitId: number) => request<ShareholderUnitDto[]>(`/ShareholderUnits/by-unit/${unitId}`),
    byShareholder: (shareholderId: number) =>
      request<ShareholderFullDto>(`/ShareholderUnits/by-shareholder/${shareholderId}`),
    create: (data: CreateShareholderUnitDto) =>
      request<ShareholderUnitDto>("/ShareholderUnits", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: UpdateShareholderUnitDto) =>
      request<ShareholderUnitDto>(`/ShareholderUnits/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) =>
      request<void>(`/ShareholderUnits/${id}`, { method: "DELETE" }),
  },

  apartmentSales: {
    list: () =>
      request<ApartmentSaleDto[]>("/ApartmentSales"),
    get: (id: number) =>
      request<ApartmentSaleDto>(`/ApartmentSales/${id}`),
    byApartment: (apartmentId: number) =>
      request<ApartmentSaleDto>(`/ApartmentSales/by-apartment/${apartmentId}`),
    create: (data: CreateApartmentSaleDto) =>
      request<ApartmentSaleDto>("/ApartmentSales", { method: "POST", body: JSON.stringify(data) }),
    payInstallment: (installmentId: number, data: PayInstallmentDto) =>
      request<ApartmentSaleInstallmentDto>(`/ApartmentSales/installments/${installmentId}/pay`, {
        method: "POST", body: JSON.stringify(data),
      }),
  },

  financialCategories: {
    list: (type?: TransactionType) => {
      const q = type !== undefined ? `?TransactionType=${type}` : "";
      return request<FinancialCategoryDto[]>(`/FinancialCategories${q}`);
    },
    grouped: () =>
      request<string[]>("/FinancialCategories/grouped"),
    get: (id: number) => request<FinancialCategoryDto>(`/FinancialCategories/${id}`),
    create: (data: CreateFinancialCategoryDto) =>
      request<FinancialCategoryDto>("/FinancialCategories", { method:"POST", body:JSON.stringify(data) }),
    update: (id: number, data: UpdateFinancialCategoryDto) =>
      request<FinancialCategoryDto>(`/FinancialCategories/${id}`, { method:"PUT", body:JSON.stringify(data) }),
    delete: (id: number) =>
      request<void>(`/FinancialCategories/${id}`, { method:"DELETE" }),
  },

  financialTransactions: {
    list: (params?: {
      categoryId?: number; type?: TransactionType;
      fromDate?: string; toDate?: string; auditNo?: number;
    }) => {
      const q = new URLSearchParams();
      if (params?.categoryId !== undefined) q.set("categoryId", String(params.categoryId));
      if (params?.type        !== undefined) q.set("type",       String(params.type));
      if (params?.fromDate)                  q.set("fromDate",   params.fromDate);
      if (params?.toDate)                    q.set("toDate",     params.toDate);
      if (params?.auditNo     !== undefined) q.set("auditNo",    String(params.auditNo));
      const qs = q.toString();
      return request<FinancialTransactionDto[]>(`/FinancialTransactions${qs ? "?" + qs : ""}`);
    },
    get: (id: number) =>
      request<FinancialTransactionDto>(`/FinancialTransactions/${id}`),
    summary: (params?: { fromDate?: string; toDate?: string }) => {
      const q = new URLSearchParams();
      if (params?.fromDate) q.set("fromDate", params.fromDate);
      if (params?.toDate)   q.set("toDate",   params.toDate);
      const qs = q.toString();
      return request<FinancialSummaryDto>(`/FinancialTransactions/summary${qs ? "?" + qs : ""}`);
    },
    create: (data: CreateFinancialTransactionDto) =>
      request<FinancialTransactionDto>("/FinancialTransactions", { method:"POST", body:JSON.stringify(data) }),
    update: (id: number, data: UpdateFinancialTransactionDto) =>
      request<FinancialTransactionDto>(`/FinancialTransactions/${id}`, { method:"PUT", body:JSON.stringify(data) }),
    delete: (id: number) =>
      request<void>(`/FinancialTransactions/${id}`, { method:"DELETE" }),
  },

  financialAudits: {
    list: () => withAlwaysFallback(
      () => request<FinancialAuditDto[]>("/FinancialAudits"),
      () => [...MOCK_AUDITS]
    ),
    get: (id: number) => withAlwaysFallback(
      () => request<FinancialAuditDto>(`/FinancialAudits/${id}`),
      () => {
        const a = MOCK_AUDITS.find(x => x.id === id);
        if (!a) throw new Error("Not found");
        return a;
      }
    ),
    create: (data: CreateFinancialAuditDto) => withAlwaysFallback(
      () => request<FinancialAuditDto>("/FinancialAudits", { method:"POST", body:JSON.stringify(data) }),
      () => {
        const next: FinancialAuditDto = { ...data, id: Date.now(), createdAt: new Date().toISOString() };
        MOCK_AUDITS = [...MOCK_AUDITS, next];
        return next;
      }
    ),
    delete: (id: number) => withAlwaysFallback(
      () => request<void>(`/FinancialAudits/${id}`, { method:"DELETE" }),
      () => { MOCK_AUDITS = MOCK_AUDITS.filter(a => a.id !== id); }
    ),
  },
  
  unitAudits: {
    list: (unitId: number) => withAlwaysFallback(
      () => request<UnitAuditDto[]>(`/Units/${unitId}/audits`),
      () => {
        const existing = MOCK_UNIT_AUDITS.filter(a => a.unitId === unitId);
        if (existing.length) return existing;
        return [
          {
            id:        unitId * 1000 + 1,
            unitId,
            unitName:  `مشروع ${unitId}`,
            name:      "جرد 1",
            fromDate:  "2026-07-01",
            toDate:    "2026-07-31",
            status:    UnitAuditStatus.Closed,
            totalExpenses: 120_000,
            shareholderShares: [],
            previousUnitAuditId: null,
            closedAt:  "2026-08-01T02:00:00Z",
            createdAt: "2026-07-01T00:00:00Z",
          },
          {
            id:        unitId * 1000 + 2,
            unitId,
            unitName:  `مشروع ${unitId}`,
            name:      "جرد 2",
            fromDate:  "2026-08-01",
            toDate:    "2026-08-31",
            status:    UnitAuditStatus.Pending,
            totalExpenses: 45_000,
            shareholderShares: [],
            previousUnitAuditId: unitId * 1000 + 1,
            closedAt:  null,
            createdAt: "2026-08-01T00:00:00Z",
          },
        ] as UnitAuditDto[];
      }
    ),
    create: (unitId: number, data: CreateUnitAuditDto) => withAlwaysFallback(
      () => request<UnitAuditDto>(`/Units/${unitId}/audits`, { method: "POST", body: JSON.stringify(data) }),
      () => {
        const hasPending = MOCK_UNIT_AUDITS.some(a => a.unitId === unitId && a.status === 0);
        if (hasPending) throw new Error("يوجد جرد مفتوح بالفعل لهذا المشروع — اقفله الأول");
        const next: UnitAuditDto = {
          id:        Date.now(),
          unitId,
          unitName:  null,
          name:      data.name,
          fromDate:  data.fromDate,
          toDate:    null,        
          status:    UnitAuditStatus.Pending,
          totalExpenses: 0,
          shareholderShares: [],
          previousUnitAuditId: data.previousUnitAuditId ?? null,
          closedAt:  null,
          createdAt: new Date().toISOString(),
        };
        MOCK_UNIT_AUDITS = [...MOCK_UNIT_AUDITS, next];
        return next;
      }
    ),
    currentExpenses: (unitId: number) => withAlwaysFallback(
      () => request<UnitExpenseSummaryDto>(`/Units/${unitId}/audits/current-expenses`),
      () => {
        const pending = MOCK_UNIT_AUDITS.find(a => a.unitId === unitId && a.status === 0);
        return {
          unitId,
          fromDate: pending?.fromDate ?? "",
          toDate:   pending?.toDate   ?? "",
          totalExpenses: 0,
          shareholderBreakdown: [],
        } as UnitExpenseSummaryDto;
      }
    ),
    close: (unitId: number, auditId: number, closeDate?: string) => withAlwaysFallback(
      () => request<UnitAuditDto>(`/Units/${unitId}/audits/${auditId}/close`, {
        method: "POST",
        body: JSON.stringify({ closeDate: closeDate ?? new Date().toISOString() }),
      }),
      () => {
        MOCK_UNIT_AUDITS = MOCK_UNIT_AUDITS.map(a =>
          a.id === auditId ? { ...a, status: 1, closedAt: new Date().toISOString() } : a
        );
        return MOCK_UNIT_AUDITS.find(a => a.id === auditId)!;
      }
    ),
    expenseSummary: (unitId: number, fromDate: string, toDate: string) => withAlwaysFallback(
      () => {
        const q = new URLSearchParams({ fromDate, toDate });
        return request<UnitExpenseSummaryDto>(`/Units/${unitId}/finances/summary?${q}`);
      },
      () => ({ unitId, fromDate, toDate, totalExpenses: 0, shareholderBreakdown: [] } as UnitExpenseSummaryDto)
    ),
  },

  finances: {
    list: (params?: { unitId?: number; shareholderId?: number; type?: FinanceType; fromDate?: string; toDate?: string }) => {
      const q = new URLSearchParams();
      if (params?.unitId        !== undefined) q.set("unitId",        String(params.unitId));
      if (params?.shareholderId !== undefined) q.set("shareholderId", String(params.shareholderId));
      if (params?.type          !== undefined) q.set("type",          String(params.type));
      if (params?.fromDate)                    q.set("fromDate",      params.fromDate);
      if (params?.toDate)                      q.set("toDate",        params.toDate);
      const qs = q.toString();
      return request<FinanceDto[]>(`/Finances${qs ? "?" + qs : ""}`);
    },
    get: (id: number) =>
      request<FinanceDto>(`/Finances/${id}`),
    create: (data: CreateFinanceDto) =>
      request<FinanceDto>("/Finances", { method: "POST", body: JSON.stringify(data) }),
    update: (id: number, data: UpdateFinanceDto) =>
      request<FinanceDto>(`/Finances/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: number) =>
      request<void>(`/Finances/${id}`, { method: "DELETE" }),
    summaryByUnit: (unitId: number) =>
      request<ProjectFinanceSummaryDto>(`/Finances/summary/unit/${unitId}`),
    shareholdersReport: () =>
      request<ShareholderFinanceReportDto[]>("/Finances/shareholders-report"),
    shareholderReport: (shareholderId: number) =>
      request<ShareholderFinanceReportDto>(`/Finances/shareholders-report/${shareholderId}`),
    updateCreditBalance: (shareholderId: number, unitId: number, data: { amount: number; notes?: string | null }) =>
      request<void>(`/Finances/shareholders-report/credit-balance`, {
        method: "PUT",
        body: JSON.stringify({
          shareholderId,
          unitId,
          creditBalance: data.amount,
          resetToAuto:   false,
          notes:         data.notes ?? null,
        }),
      }),
    // مصاريف المساهم مع تفاصيل الجرود — الـ API الجديد
    myProjectExpenses: (shareholderId: number) =>
      request<import("./types").MyProjectExpensesResponseDto>(
        `/Finances/my-project-expenses?shareholderId=${shareholderId}`
      ),
    myProjectPayments: (shareholderId: number) =>
      request<import("./types").MyProjectPaymentsResponseDto>(
        `/Finances/my-project-payments?shareholderId=${shareholderId}`
      ),
  },
  // ─── Reports (تقارير شاملة) ──────────────────────────────────────────────
  reports: {
    shareholder: (shareholderId: number) =>
      request<import("./types").ShareholderComprehensiveReportDto>(`/Reports/shareholder/${shareholderId}`),
    allShareholders: () =>
      request<import("./types").ShareholderComprehensiveReportDto[]>("/Reports/all-shareholders"),
    project: (unitId: number) =>
      request<import("./types").ProjectComprehensiveReportDto>(`/Reports/project/${unitId}`),
    allProjects: () =>
      request<import("./types").ProjectComprehensiveReportDto[]>("/Reports/all-projects"),
    // التقرير المالي الجديد
    financialStatement: () =>
      request<import("./types").FinancialStatementDto[]>("/Reports/financial-statement/all-projects"),
  },

  contracts: {
    getAll: () =>
      request<ShareholderContractDto[]>("/ShareholderContracts/get-all-contracts"),

    getById: (id: number) =>
      request<ShareholderContractDto>(`/ShareholderContracts/get-contract/${id}`),

    byShareholder: (shareholderId: number) =>
      request<ShareholderContractDto[]>(
        `/ShareholderContracts/by-shareholder-contracts/${shareholderId}`
      ),

    byUnit: (unitId: number) =>
      request<ShareholderContractDto[]>(
        `/ShareholderContracts/by-unit-contracts/${unitId}`
      ),

    byUnitGrouped: (unitId: number) =>
      request<Record<string, ShareholderContractDto[]>>(
        `/ShareholderContracts/by-unit-contracts-grouped/${unitId}`
      ),

    upload: (
      shareholderId: number,
      file: File,
      description?: string,
      contractType?: string,
      unitId?: number,
      folderName?: string,
      files?: File[],
    ) => {
      const form = new FormData();
      form.append("shareholderId", String(shareholderId));
      form.append("file", file);
      if (description)  form.append("description",  description);
      if (contractType) form.append("contractType", contractType);
      if (unitId !== undefined) form.append("unitId", String(unitId));
      if (folderName)   form.append("folderName",   folderName);
      if (files?.length) files.forEach(f => form.append("files", f));
      return fetch(`${UPLOAD_URL}/ShareholderContracts/upload-contract`, {
        method: "POST",
        headers: { ...getAuthHeaders() },
        body: form,
      }).then(async (res) => {
        if (!res.ok) {
          const txt = await res.text().catch(() => "");
          throw new Error(`${res.status}: ${txt}`);
        }
        const txt = await res.text();
        return txt ? JSON.parse(txt) as ShareholderContractDto : undefined;
      });
    },

    download: (id: number) =>
      fetch(`${UPLOAD_URL}/ShareholderContracts/download/${id}`, {
        headers: getAuthHeaders(),
      }).then(async (res) => {
        if (!res.ok) throw new Error(`${res.status}`);
        return res.blob();
      }),

    downloadFolder: (params: { unitId?: number; shareholderId?: number; folderName?: string }) => {
      const q = new URLSearchParams();
      if (params.unitId        !== undefined) q.set("unitId",        String(params.unitId));
      if (params.shareholderId !== undefined) q.set("shareholderId", String(params.shareholderId));
      if (params.folderName)                  q.set("folderName",    params.folderName);
      return fetch(`${UPLOAD_URL}/ShareholderContracts/download-folder?${q}`, {
        headers: getAuthHeaders(),
      }).then(async (res) => {
        if (!res.ok) throw new Error(`${res.status}`);
        return res.blob();
      });
    },

    update: (id: number, data: UpdateContractDto) =>
      request<ShareholderContractDto>(`/ShareholderContracts/update/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),

    delete: (id: number) =>
      request<void>(`/ShareholderContracts/delete/${id}`, { method: "DELETE" }),

    uploadWordFolder: (unitId: number, files: File[], folderName?: string, description?: string) => {
      const form = new FormData();
      form.append("UnitId", String(unitId));
      if (folderName)   form.append("FolderName",   folderName);
      if (description)  form.append("Description",  description);
      // نحدد الـ MIME type صراحةً عشان الباك يتعرف عليها كـ Word
      const wordMime = (f: File) => {
        const ext = f.name.toLowerCase().split(".").pop();
        if (ext === "docx") return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
        if (ext === "doc")  return "application/msword";
        return f.type || "application/octet-stream";
      };
      const fixedFiles = files.map(f => new File([f], f.name, { type: wordMime(f) }));
      if (fixedFiles.length > 0) form.append("File", fixedFiles[0]);
      if (fixedFiles.length > 1) fixedFiles.slice(1).forEach(f => form.append("Files", f));
      return fetch(`${UPLOAD_URL}/ShareholderContracts/upload-word-folder`, {
        method: "POST",
        headers: { ...getAuthHeaders() },
        body: form,
      }).then(async (res) => {
        if (!res.ok) { const txt = await res.text().catch(() => ""); throw new Error(`${res.status}: ${txt}`); }
        return true;
      });
    },

    deleteFolder: (params: { unitId?: number; shareholderId?: number; folderName?: string }) => {      const q = new URLSearchParams();
      if (params.unitId        !== undefined) q.set("unitId",        String(params.unitId));
      if (params.shareholderId !== undefined) q.set("shareholderId", String(params.shareholderId));
      if (params.folderName)                  q.set("folderName",    params.folderName);
      return request<void>(`/ShareholderContracts/delete-folder?${q}`, { method: "DELETE" });
    },
  },

  // ─── Notifications ──────────────────────────────────────────────────────────
  notifications: {
    list: () =>
      request<import("./types").NotificationDto[]>("/Notifications"),
    unreadCount: () =>
      request<import("./types").UnreadCountDto>("/Notifications/unread-count"),
    markRead: (id: number) =>
      request<void>(`/Notifications/${id}/read`, { method: "PUT" }),
    markAllRead: () =>
      request<void>("/Notifications/read-all", { method: "PUT" }),
  },
};