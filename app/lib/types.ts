// ─── Enums ───────────────────────────────────────────────────────────────────

export enum ApartmentStatus {
  Available        = 0,
  Sold             = 1,
  Rented           = 2,
  UnderMaintenance = 3,
}

export const ApartmentStatusLabels: Record<ApartmentStatus, string> = {
  [ApartmentStatus.Available]:        "متاح",
  [ApartmentStatus.Sold]:             "مكتمل",
  [ApartmentStatus.Rented]:           "مؤجر",
  [ApartmentStatus.UnderMaintenance]: "تحت الصيانة",
};

export const ApartmentStatusColors: Record<ApartmentStatus, string> = {
  [ApartmentStatus.Available]:        "bg-emerald-100 text-emerald-700",
  [ApartmentStatus.Sold]:             "bg-blue-100 text-blue-700",
  [ApartmentStatus.Rented]:           "bg-amber-100 text-amber-700",
  [ApartmentStatus.UnderMaintenance]: "bg-red-100 text-red-700",
};

// ─── Ownership completion helpers ────────────────────────────────────────────

/** Returns a badge-like descriptor based on total ownership percentage of an apartment */
export function ownershipBadge(totalPct: number): {
  label: string;
  sub:   string;
  color: string;
  bg:    string;
  dot:   string;
} {
  if (totalPct >= 100) {
    return {
      label: "مكتمل",
      sub:   "100%",
      color: "text-emerald-700",
      bg:    "bg-emerald-50 border-emerald-200",
      dot:   "bg-emerald-500",
    };
  }
  const remaining = (100 - totalPct).toFixed(1);
  return {
    label: "غير مكتمل",
    sub:   `${totalPct.toFixed(1)}% مسجّل · متبقي ${remaining}%`,
    color: "text-amber-700",
    bg:    "bg-amber-50 border-amber-200",
    dot:   "bg-amber-400",
  };
}

// ─── DTOs ────────────────────────────────────────────────────────────────────

export interface ShareholderDto {
  id: number;
  fullName: string | null;
  nationalId: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  createdAt: string;
  isActive: boolean;
  identityUserId?: string | null;
  generatedPassword?: string | null;
  password?:string | null;
  
}

export interface CreateShareholderDto {
  fullName?: string | null;
  nationalId?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  password?: string | null;
}

export interface UpdateShareholderDto {
  fullName?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  isActive?: boolean;
  password?: string | null;
}

export interface UnitDto {
  id:                    number;
  code:                  string | null;
  name:                  string | null;
  description:           string | null;
  totalApartments:       number;
  numFloors:             number;
  numApartmentsFloor:    number | null;
  address:               string | null;
  // Financial & share fields (returned by API)
  numOfShareholders?:    number | null;
  numOfShares?:          number | null;
  stockRatio?:           number | null;
  landSharePrice?:       number | null;
  purchasePrice?:        number | null;
  commission?:           number | null;
  legalContractCosts?:   number | null;
  realEstateRegExpenses?:number | null;
  demolitionPermit?:     number | null;
  buildingPermit?:       number | null;
}

export interface CreateUnitDto {
  code?: string | null;
  name?: string | null;
  description?: string | null;
  totalApartments?: number;
  numFloors?: number;
  numApartmentsFloor?: number | null;
  address?: string | null;
}

// ─── ShareholderUnit (list / by-unit) ────────────────────────────────────────

export interface ShareholderUnitDto {
  id:              number;
  shareholderId:   number;
  shareholderName: string | null;
  unitId:          number;
  unitName:        string | null;
  sharesCount:     number;
}


export interface ShareholderUnitApartment {
  apartmentId:         number;
  apartmentNumber:     string | null;
  floor:               string | null;
  ownershipPercentage: number;
}

export interface ShareholderUnitEntry {
  unitId:                    number;
  unitName:                  string | null;
  unitCode:                  string | null;
  sharesCount:               number;
  sharePercentage:           number;
  remainingSharePercentage?: number;  
  apartments:                ShareholderUnitApartment[];
}

export interface ShareholderFullDto {
  shareholderId:   number;
  shareholderName: string | null;
  nationalId:      string | null;
  units:           ShareholderUnitEntry[];
}

export interface CreateShareholderUnitDto {
  shareholderId: number;
  unitId:        number;
  sharesCount:   number;
}

export interface UpdateShareholderUnitDto {
  sharesCount: number;
}

// ─── UpdateUnitDto (extended with financial fields) ───────────────────────────

export interface UpdateUnitDto {
  name?:                  string | null;
  description?:           string | null;
  totalApartments?:       number | null;
  numFloors?:             number | null;
  numApartmentsFloor?:    number | null;
  address?:               string | null;
  // Financial fields
  purchasePrice?:         number | null;
  commission?:            number | null;
  legalContractCosts?:    number | null;
  realEstateRegExpenses?: number | null;
  demolitionPermit?:      number | null;
  buildingPermit?:        number | null;
  numOfShareholders?:     number | null;
  numOfShares?:           number | null;
  landSharePrice?:        number | null;
  stockRatio?:            number | null;
}

export interface ApartmentDto {
  id: number;
  apartmentNumber: string | null;
  floor: string | null;
  unitId: number;
  unitName: string | null;
  status: ApartmentStatus;
  statusName: string | null;
}

export interface AvailableApartmentDto {
  apartmentId:                           number;
  apartmentNumber:                       string | null;
  floor:                                 string | null;
  unitId:                                number;
  unitName?:                             string | null;
  unitCode?:                             string | null;
  status:                                ApartmentStatus;
  statusName?:                           string | null;
  totalOwnershipPercentage:              number;   // مجموع النسب المسجلة
  remainingOwnershipPercentage:          number;   // الباقي المتاح
  currentShareholderOwnershipPercentage: number;   // نسبة المساهم الحالي
}

export interface CreateApartmentDto {
  apartmentNumber?: string | null;
  floor?: string | null;
  unitId?: number;
  status?: ApartmentStatus;
}

export interface UpdateApartmentDto {
  apartmentNumber?: string | null;
  floor?: string | null;
  status?: ApartmentStatus;
}

export interface ApartmentOwnershipDto {
  id: number;
  apartmentId: number;
  apartmentNumber: string | null;
  shareholderId: number;
  shareholderName: string | null;
  ownershipPercentage: number;
}

export interface CreateApartmentOwnershipDto {
  apartmentId?: number;
  shareholderId?: number;
  ownershipPercentage?: number;
}

export interface UpdateApartmentOwnershipDto {
  ownershipPercentage?: number;
}

// ─── Financial ────────────────────────────────────────────────────────────────

export enum TransactionType {
  Expense = 2,
  Revenue = 1,
}

export enum PaymentMethod {
  Cash    = 1,
  Bank    = 2,
  Cheque  = 3,
}

export const TransactionTypeLabels: Record<TransactionType, string> = {
  [TransactionType.Expense]: "مصروف",
  [TransactionType.Revenue]: "إيراد",
};

export const PaymentMethodLabels: Record<PaymentMethod, string> = {
  [PaymentMethod.Cash]:   "نقدي",
  [PaymentMethod.Bank]:   "تحويل بنكي",
  [PaymentMethod.Cheque]: "شيك",
};

export interface FinancialCategoryDto {
  id:          number;
  name:        string;
  type:        TransactionType;
  description: string | null;
}

export interface CreateFinancialCategoryDto {
  name:         string;
  type:         TransactionType;
  description?: string | null;
}

export interface UpdateFinancialCategoryDto {
  name?:        string;
  type?:        TransactionType;
  description?: string | null;
  
}

export interface FinancialTransactionDto {
  id:                    number;
  categoryId:            number;
  categoryName?:         string | null;
  type?:                 TransactionType;
  transactionType?:      TransactionType;
  amount:                number;
  description?:          string | null;
  date?:                 string | null;
  transactionDate?:      string | null;
  notes?:                string | null;
  auditNo?:              number | null;
  auditNu?:              number | null;
  paymentMethod?:        PaymentMethod | null;
  paidToOrReceivedFrom?: string | null;
  referenceNumber?:      string | null;
  unitId?:               number | null;
  unitName?:             string | null;
}

export interface CreateFinancialTransactionDto {
  categoryId:             number;
  transactionType:        TransactionType;   // اسم الحقل الصح في الـ API
  type?:                  TransactionType;   // fallback للتوافق
  amount:                 number;
  description?:           string | null;
  transactionDate:        string;            // اسم الحقل الصح في الـ API
  date?:                  string;            // fallback للتوافق
  notes?:                 string | null;
  auditNo?:               number | null;
  paymentMethod?:         PaymentMethod | null;
  paidToOrReceivedFrom?:  string | null;
  referenceNumber?:       string | null;
  unitId?:                number | null;
}

export interface UpdateFinancialTransactionDto {
  categoryId?:            number;
  amount?:                number;
  description?:           string | null;
  date?:                  string;
  notes?:                 string | null;
  paymentMethod?:         PaymentMethod | null;
  paidToOrReceivedFrom?:  string | null;
  referenceNumber?:       string | null;
}

export interface FinancialSummaryDto {
  totalRevenues?:          number;    // اسم الـ API الفعلي
  totalRevenue?:           number;    // fallback (اسم قديم)
  totalExpenses:           number;
  netBalance?:             number;    // اسم الـ API الفعلي
  netProfit?:              number;    // fallback (اسم قديم)
  auditNo?:                number | null;
  totalTransactionsCount?: number;
}

export interface ShareholderContractDto {
  id:             number;
  shareholderId:  number;
  shareholderName?: string | null;
  unitId?:        number | null;
  unitName?:      string | null;
  folderName?:    string | null;
  fileName:       string | null;
  fileUrl?:       string | null;
  filePath?:      string | null;
  contentType?:   string | null;
  uploadedAt?:    string | null;
  description?:   string | null;
  contractType?:  string | null;
}

export interface UpdateContractDto {
  description?:  string | null;
  contractType?: string | null;
}

export type UserRole = "admin" | "shareholder";

export interface AuthUser {
  id: number;
  name: string;
  role: UserRole;
  shareholderId?: number;
  token?: string;          // JWT from API
  email?: string;
}

// ─── Login DTOs ───────────────────────────────────────────────────────────────

export interface LoginDto {
  userName: string;
  password: string;
}

export interface LoginResponseDto {
  token:           string | null;
  userName:        string | null;
  email:           string | null;
  shareholderName: string | null;
  shareholderId:   number | null;
}

// ─── Financial Audit (جرد) ────────────────────────────────────────────────────

export interface FinancialAuditDto {
  id:               number;
  name:             string;
  fromDate:         string;
  toDate:           string;
  openingBalance:   number;
  totalRevenue:     number;
  totalExpenses:    number;
  netResult:        number;
  closingBalance:   number;
  previousAuditId:  number | null;
  createdAt:        string;
}

export type CreateFinancialAuditDto = Omit<FinancialAuditDto, "id" | "createdAt">;


export enum FinanceType {
  Expense = 1,
  Payment = 2,
}

export const FinanceTypeLabels: Record<FinanceType, string> = {
  [FinanceType.Expense]: "مديونية",
  [FinanceType.Payment]: "دفعة",
};

export interface FinanceDto {
  id:              number;
  date:            string;
  description:     string | null;
  amount:          number;
  type:            FinanceType;
  typeName?:       string | null;
  unitId:          number;
  unitName?:       string | null;
  unitCode?:       string | null;
  shareholderId?:  number | null;
  shareholderName?:string | null;
  notes?:          string | null;
  auditId?:        number | null;
  auditName?:      string | null;  // اسم الجرد المرتبط — الباك يرجعه
  createdAt:       string;
}

export interface CreateFinanceDto {
  date:           string;
  description?:   string | null;
  amount:         number;
  type:           FinanceType;
  unitId:         number;
  shareholderId?: number | null;
  notes?:         string | null;
  auditId?:       number | null;   // الجرد اللي بيتسدد فيه (للدفعات)
}

export interface UpdateFinanceDto {
  date?:          string;
  description?:   string | null;
  amount?:        number;
  type?:          FinanceType;
  unitId?:        number;
  shareholderId?: number | null;
  notes?:         string | null;
}

/** GET /api/Finances/summary/unit/{unitId} */
export interface ProjectFinanceSummaryDto {
  unitId:                number;
  unitName?:             string | null;
  unitCode?:             string | null;
  totalBaseCosts:        number;
  totalProjectExpenses:  number;
  totalCost:             number;   // readOnly = baseCosts + projectExpenses
  totalPaymentsReceived: number;
  remainingBalance:      number;   // readOnly = totalCost - totalPaymentsReceived
}

/** GET /api/Finances/shareholders-report */
export interface ShareholderUnitFinanceDetailDto {
  unitId:                       number;
  unitName?:                    string | null;
  unitCode?:                    string | null;
  shareholderId?:               number | null;
  shareholderName?:             string | null;
  sharesCount:                  number;
  totalShares:                  number;
  sharePercentage:              number;
  unitBaseCosts:                number;
  shareholderBaseCostsShare?:   number;
  unitProjectExpenses:          number;
  shareholderAuditExpensesShare?: number;
  totalUnitCost:                number;
  owedAmount:                   number;
  paidAmount:                   number;
  generalPaidAmount?:           number;
  auditPaidAmount?:             number;
  excessGeneralPayment?:        number;
  auditDeductedFromCredit?:     number;
  creditBalance?:               number;
  debtAmount:                   number;
  totalOwed?:                   number;
  totalPaid?:                   number;
  totalDebt?:                   number;
  // الجرود — بترجع مباشرة من shareholders-report
  audits?: {
    auditId:               number;
    auditName:             string;
    fromDate:              string;
    toDate?:               string | null;
    status:                UnitAuditStatus;
    statusName?:           string | null;
    isClosed:              boolean;
    totalAuditExpenses:    number;
    shareholderAuditShare: number;
    shareholderAuditPaid:  number;
    shareholderAuditDebt:  number;
  }[] | null;
}

export interface ShareholderFinanceReportDto {
  shareholderId:    number;
  shareholderName?: string | null;
  nationalId?:      string | null;
  units?:           ShareholderUnitFinanceDetailDto[] | null;
  totalOwedAmount:  number;   // readOnly
  totalPaidAmount:  number;   // readOnly
  totalDebtAmount:  number;   // readOnly
}


export enum UnitAuditStatus {
  Pending = 0,
  Closed  = 1,
}

export interface UnitAuditShareholderShare {
  shareholderId:   number;
  shareholderName: string | null;
  sharePercentage: number;          
  shareAmount:     number;          
}

export interface UnitAuditDto {
  id:                   number;
  unitId:               number;
  unitName?:            string | null;
  name:                 string;
  fromDate:             string;
  toDate?:              string | null;  // اختياري — الجرد يُقفل يدوياً
  status:               UnitAuditStatus;
  totalExpenses:        number;
  shareholderShares:    UnitAuditShareholderShare[];
  previousUnitAuditId?: number | null;
  closedAt?:            string | null;
  createdAt:            string;
}

/** POST /api/Units/{unitId}/audits — إنشاء جرد جديد (فترة بس، بدون حساب) */
export interface CreateUnitAuditDto {
  name:                 string;
  fromDate:             string;
  previousUnitAuditId?: number | null;
  // toDate أُزيل — الجرد مفتوح ويُقفل يدوياً بالزرار
}

/** GET /api/Units/{unitId}/audits/current-expenses — معاينة حية للجرد الـ Pending */
export interface UnitExpenseSummaryDto {
  unitId:        number;
  fromDate:      string;
  toDate:        string;
  totalExpenses: number;
  shareholderBreakdown: {
    shareholderId:    number;
    shareholderName:  string | null;
    sharePercentage:  number;
    shareAmount:      number;
  }[];
}

// ─── Apartment Sales (مبيعات الشقق) ─────────────────────────────────────────

export interface ApartmentSaleInstallmentDto {
  id:                number;
  apartmentSaleId:   number;
  installmentNumber: number;
  dueDate:           string;
  amount:            number;
  isPaid:            boolean;
  paidDate?:         string | null;
  notes?:            string | null;
}

export interface ShareholderPayoutShareDto {
  shareholderId:       number;
  shareholderName?:    string | null;
  ownershipPercentage: number;
  shareAmount:         number;
}

export interface ApartmentSaleDto {
  id:                        number;
  apartmentId:               number;
  apartmentNumber?:          string | null;
  floor?:                    string | null;
  unitId:                    number;
  unitName?:                 string | null;
  buyerName?:                string | null;
  buyerPhone?:               string | null;
  buyerNationalId?:          string | null;
  totalPrice:                number;
  downPayment:               number;
  installmentMonthsCount:    number;
  monthlyInstallmentAmount:  number;
  saleDate:                  string;
  firstInstallmentDueDate:   string;
  notes?:                    string | null;
  shareholdersPayoutBreakdown?: ShareholderPayoutShareDto[] | null;
  installments?:             ApartmentSaleInstallmentDto[] | null;
}

export interface CreateApartmentSaleDto {
  apartmentId:             number;
  buyerName?:              string | null;
  buyerPhone?:             string | null;
  buyerNationalId?:        string | null;
  totalPrice:              number;
  downPayment:             number;
  installmentMonthsCount:  number;
  saleDate?:               string | null;
  firstInstallmentDueDate?: string | null;
  notes?:                  string | null;
}

export interface PayInstallmentDto {
  paidDate?: string | null;
  notes?:    string | null;
}

// ─── Comprehensive Reports ────────────────────────────────────────────────────

export interface ShareholderInfoDto {
  id?:            number;           // الحقل الجديد من الباك
  shareholderId?: number;           // fallback قديم
  fullName?:      string | null;
  nationalId?:    string | null;
  phone?:         string | null;
  email?:         string | null;
}

export interface ShareholderComprehensiveReportDto {
  profile?:                       ShareholderInfoDto | null;
  projects?:                      (ShareholderUnitFinanceDetailDto & {
    audits?:       AuditReportDto[] | null;   // الحقل الجديد
    unitAudits?:   AuditReportDto[] | null;   // fallback قديم
    creditBalance?: number;
    pendingAudit?: boolean;
  })[] | null;
  transactions?:                  FinanceDto[] | null;
  apartmentOwnerships?:           ApartmentOwnershipDto[] | null;
  contracts?:                     ShareholderContractDto[] | null;
  totalProjectsCount:             number;
  totalSharesOwned:               number;
  // حقول الإجماليات الجديدة
  totalBaseCostsShare?:           number;
  totalAuditExpensesShare?:       number;
  totalOwedAmount:                number;
  totalGeneralPaidAmount?:        number;
  totalAuditPaidAmount?:          number;
  totalPaidAmount:                number;
  totalCreditBalance:             number;
  totalRemainingDebt:             number;
  totalApartmentsCoOwnedCount:    number;
}

/** نصيب مساهم في جرد واحد */
export interface AuditShareholderDetail {
  shareholderId:    number;
  shareholderName?: string | null;
  sharePercentage:  number;
  shareAmount:      number;
  paidAmount?:      number;
  remainingDebt?:   number;
}

/** جرد مع تفصيل النصيب — مستخدم في التقارير الشاملة */
export interface AuditReportDto {
  // ID — يدعم id (الجديد) و auditId (القديم)
  id?:                  number;
  auditId?:             number;
  // الاسم — يدعم name (الجديد) و auditName (القديم)
  name?:                string;
  auditName?:           string;
  fromDate:             string;
  closedAt?:            string | null;
  // حقل الحالة — يدعم الشكل القديم (status) والجديد (isClosed)
  status?:              UnitAuditStatus;
  isClosed?:            boolean;
  // إجمالي المصاريف — يدعم الاسمين
  totalExpenses?:       number;
  totalAuditExpenses?:  number;
  // تفصيل نصيب المساهم (تقرير المساهم) — الشكل الجديد
  shareholderAuditShare?: number | null;
  shareholderAuditPaid?:  number | null;
  shareholderAuditDebt?:  number | null;
  // الشكل القديم كـ fallback
  shareholderShare?:    AuditShareholderDetail | null;
  // توزيع المساهمين (تقرير المشروع) — يدعم الاسمين
  shareholderShares?:   AuditShareholderDetail[] | null;   // الاسم الفعلي
  shareholderBreakdown?: AuditShareholderDetail[] | null;  // fallback قديم
}

export interface AuditsSummaryDto {
  totalAudits:      number;
  closedAudits:     number;
  totalDistributed: number;
  totalCollected:   number;
  pendingAudit?:    { auditId: number; fromDate: string } | null;
}

export interface ProjectInfoDto {
  unitId:          number;
  code?:           string | null;   // الاسم الصح من الـ API
  name?:           string | null;   // الاسم الصح من الـ API
  unitName?:       string | null;   // fallback
  unitCode?:       string | null;   // fallback
  address?:        string | null;
  numFloors:       number;
  totalApartments: number;
}

/** شكل فولدر الوثائق في التقرير */
export interface ContractFolderDto {
  folderName?:  string | null;
  unitId?:      number | null;
  description?: string | null;
  uploadedAt?:  string | null;
  files:        ShareholderContractDto[];
}

/** مساهم في تقرير المشروع */
export interface ProjectShareholderDto {
  shareholderId:   number;
  fullName?:       string | null;
  shareholderName?: string | null;  // fallback
  sharesCount:     number;
  sharePercentage: number;
  totalOwed?:      number;
  totalPaid?:      number;
  totalDebt?:      number;
  // حقول قديمة كـ fallback
  owedAmount?:     number;
  paidAmount?:     number;
  debtAmount?:     number;
  unitId?:         number;
  unitName?:       string | null;
  unitCode?:       string | null;
  totalUnitCost?:  number;
  creditBalance?:  number;
}

/** للتقرير الشامل للمشروع — مختلف عن ProjectFinanceSummaryDto */
export interface ProjectFinancialSummaryDto {
  totalProjectCost?:               number;
  totalCollectedFromShareholders?: number;
  totalExpensesPaid?:              number;
  netTreasuryBalance?:             number;
  // حقول إضافية للتوافق
  totalBaseCosts?:                 number;
  totalProjectExpenses?:           number;
  totalCost?:                      number;
  totalPaymentsReceived?:          number;
  remainingBalance?:               number;
}

export interface ProjectComprehensiveReportDto {
  projectInfo?:           ProjectInfoDto | null;
  shareholders?:          ProjectShareholderDto[] | null;
  financialSummary?:      ProjectFinancialSummaryDto | null;
  financialTransactions?: FinanceDto[] | null;
  apartments?:            ApartmentDto[] | null;
  contractFolders?:       ContractFolderDto[] | null;  // فولدرات بداخلها files[]
  // الجرود — يدعم الاسمين
  audits?:                AuditReportDto[] | null;     // الاسم الجديد الفعلي من الـ API
  unitAudits?:            AuditReportDto[] | null;     // fallback قديم
  auditsSummary?:         AuditsSummaryDto | null;
}

// ─── GET /api/Finances/my-project-expenses ────────────────────────────────────

/** حركة مصروف واحدة في مشروع المساهم */
export interface MyProjectExpenseItemDto {
  id:           number;
  date:         string;
  amount:       number;
  description?: string | null;
  notes?:       string | null;
  category?:    string | null;
}

/** جرد في مشروع المساهم مع تفاصيل نصيبه */
export interface MyProjectAuditDto {
  auditId:               number;
  auditName:             string;
  fromDate:              string;
  toDate?:               string | null;
  status:                UnitAuditStatus;
  isClosed:              boolean;
  totalAuditExpenses:    number;
  shareholderAuditShare: number;
  shareholderAuditPaid:  number;
  shareholderAuditDebt:  number;
}

/** مشروع واحد في استجابة my-project-expenses */
export interface ShareholderProjectExpensesDto {
  unitId:          number;
  unitName?:       string | null;
  sharePercentage: number;
  expenses:        MyProjectExpenseItemDto[];
  audits:          MyProjectAuditDto[];
}

// ─── GET /api/Reports/financial-statement/all-projects ────────────────────────

/** سطر سداد في التقرير المالي */
export interface FinancialStatementPaymentDto {
  id:              number;
  date:            string;
  amount:          number;
  description?:    string | null;
  shareholderName?:string | null;
}

/** مشروع واحد في التقرير المالي */
export interface FinancialStatementDto {
  unitId:          number;
  unitName?:       string | null;
  fromDate?:       string | null;
  toDate?:         string | null;
  totalExpenses:   number;
  totalPayments:   number;
  netBalance:      number;
  payments:        FinancialStatementPaymentDto[];
}

// ─── GET /api/Finances/my-project-expenses (الـ response الفعلي) ──────────────

export interface MyExpenseItemDto {
  id:                     number;
  date:                   string;
  description?:           string | null;
  amount:                 number;
  shareholderShareAmount: number;
  auditId?:               number | null;
  auditName?:             string | null;
  isManagementFee?:       boolean;
  category?:              string | null;
  notes?:                 string | null;
}

export interface MyAuditDto {
  auditId:               number;
  auditName:             string;
  fromDate:              string;
  toDate?:               string | null;
  status:                UnitAuditStatus;
  statusName?:           string | null;
  isClosed:              boolean;
  totalAuditExpenses:    number;
  shareholderAuditShare: number;
  // حقلان جديدان — محتاجهم من الباك
  shareholderAuditBaseShare?:             number | null;  // نصيبي قبل أتعاب الإدارة (shareholderAuditBaseShare)
  shareholderAuditShareBeforeManagement?: number | null;  // fallback قديم
  shareholderAuditShareAfterManagement?:  number | null;  // نصيبي بعد أتعاب الإدارة
  shareholderAuditPaid:  number;
  shareholderAuditDebt:  number;
}

export interface MyPaymentItemDto {
  id:               number;
  date:             string;
  description?:     string | null;
  auditName?:       string | null;   // الجرد المرتبط
  amount:           number;          // مبلغ السداد
  runningBalance?:  number | null;   // الرصيد المتراكم بعد هذا السداد
  notes?:           string | null;
}

export interface MyProjectDto {
  unitId:                       number;
  unitCode?:                    string | null;
  unitName?:                    string | null;
  unitAddress?:                 string | null;
  sharesCount:                  number;
  totalShares:                  number;
  sharePercentage:              number;
  purchasePrice?:               number;
  commission?:                  number;
  legalContractCosts?:          number;
  realEstateRegExpenses?:       number;
  demolitionPermit?:            number;
  buildingPermit?:              number;
  totalBaseCosts?:              number;
  shareholderBaseCostsShare?:   number;
  totalProjectExpenses?:        number;
  totalManagementExpenses?:     number;
  shareholderAuditExpensesShare?: number;
  expenses:                     MyExpenseItemDto[];
  audits:                       MyAuditDto[];
  // سجل السدادات — محتاجه من الباك
  payments?:                    MyPaymentItemDto[] | null;
  owedAmount:                   number;
  paidAmount:                   number;
  generalPaidAmount?:           number;
  auditPaidAmount?:             number;
  creditBalance:                number;
  debtAmount:                   number;
}

export interface MyProjectExpensesResponseDto {
  shareholderId:    number;
  shareholderName?: string | null;
  nationalId?:      string | null;
  projects:         MyProjectDto[];
  totalOwedAmount:  number;
  totalPaidAmount:  number;
  totalCreditBalance: number;
  totalDebtAmount:  number;
}

// ─── GET /api/Reports/financial-statement/all-projects ────────────────────────

export interface FinancialStatementTotalsDto {
  landExpenses:                  number;
  landSharePrice?:               number | null;
  totalBaseCosts:                number;
  totalOperationalExpenses:      number;
  totalExpenses:                 number;
  totalShareholderPayments:      number;
  totalApartmentSalesCollected:  number;
  totalRevenues:                 number;
  netBalance:                    number;
  totalApartmentSalesExpected:   number;
  totalApartmentSalesRemaining:  number;
}

export interface FinancialStatementDirectExpenseDto {
  id:               number;
  date:             string;
  amount:           number;
  description?:     string | null;
  shareholderId?:   number | null;
  shareholderName?: string | null;
  auditId?:         number | null;
  notes?:           string | null;
}

export interface FinancialStatementExpensesBreakdownDto {
  landExpenses:          number;
  purchasePrice:         number;
  landSharePrice?:       number | null;
  commission:            number;
  legalContractCosts:    number;
  realEstateRegExpenses: number;
  demolitionPermit:      number;
  buildingPermit:        number;
  totalBaseCosts:        number;
  totalExpenses?:        number | null;  // إجمالي المصاريف التشغيلية (بدون الأرض)
  directExpenses:        FinancialStatementDirectExpenseDto[];
}

export interface FinancialStatementPaymentItemDto {
  id:               number;
  date:             string;
  shareholderId?:   number | null;
  shareholderName?: string | null;
  amount:           number;
  description?:     string | null;
  auditId?:         number | null;
  notes?:           string | null;
}

export interface FinancialStatementRevenuesBreakdownDto {
  totalShareholderPayments:            number;
  totalApartmentDownPayments:          number;
  totalApartmentInstallmentsCollected: number;
  totalRevenues:                       number;
  shareholderPayments:                 FinancialStatementPaymentItemDto[];
}

export interface FinancialStatementApartmentOwnerDto {
  shareholderId:       number;
  shareholderName?:    string | null;
  ownershipPercentage: number;
}

export interface FinancialStatementSaleInstallmentDto {
  installmentId:     number;
  installmentNumber: number;
  dueDate:           string;
  amount:            number;
  isPaid:            boolean;
  paidDate?:         string | null;
  notes?:            string | null;
}

export interface FinancialStatementSaleDetailsDto {
  saleId:                         number;
  buyerName?:                     string | null;
  buyerPhone?:                    string | null;
  buyerNationalId?:               string | null;
  totalPrice:                     number;
  downPayment:                    number;
  installmentMonthsCount:         number;
  monthlyInstallmentAmount:       number;
  saleDate:                       string;
  firstInstallmentDueDate:        string;
  totalInstallmentsCount:         number;
  paidInstallmentsCount:          number;
  pendingInstallmentsCount:       number;
  totalPaidInstallmentsAmount:    number;
  totalCollectedAmount:           number;
  remainingAmount:                number;
  installments:                   FinancialStatementSaleInstallmentDto[];
}

export interface FinancialStatementApartmentDto {
  apartmentId:     number;
  apartmentNumber: string | null;
  floor:           string | null;
  status:          number;
  statusName:      string | null;
  owners:          FinancialStatementApartmentOwnerDto[];
  isSold:          boolean;
  saleDetails?:    FinancialStatementSaleDetailsDto | null;
}

export interface FinancialStatementActionDto {
  actionId:         string;
  date:             string;
  actionType:       string;
  actionTypeArabic: string;
  category:         "Revenue" | "Expense" | string;
  amount:           number;
  title:            string;
  description?:     string | null;
  relatedEntity?:   string | null;
  notes?:           string | null;
}

export interface FinancialStatementDto {
  unitId:             number;
  unitCode?:          string | null;
  unitName?:          string | null;
  address?:           string | null;
  totals:             FinancialStatementTotalsDto;
  expensesBreakdown:  FinancialStatementExpensesBreakdownDto;
  revenuesBreakdown:  FinancialStatementRevenuesBreakdownDto;
  apartmentsDetails:  FinancialStatementApartmentDto[];
  actionsHistory:     FinancialStatementActionDto[];
}

// ─── GET /api/Finances/my-project-payments ────────────────────────────────────

export interface MyProjectPaymentItemDto {
  id:               number;
  date:             string;
  description?:     string | null;
  auditId?:         number | null;
  auditName?:       string | null;
  amount:           number;
  runningBalance?:  number | null;
  notes?:           string | null;
}

export interface MyProjectPaymentDto {
  unitId:    number;
  unitName?: string | null;
  unitCode?: string | null;
  payments:  MyProjectPaymentItemDto[];
  totalPaid: number;
}

export interface MyProjectPaymentsResponseDto {
  shareholderId:    number;
  shareholderName?: string | null;
  projects:         MyProjectPaymentDto[];
  totalPaidAmount:  number;
}

// ─── Notifications ────────────────────────────────────────────────────────────

export interface NotificationDto {
  id:              number;
  title:           string;
  body?:           string | null;
  type?:           string | null;
  isRead:          boolean;
  createdAt:       string;
  relatedEntityId?: number | null;
  relatedUrl?:     string | null;
}

export interface UnreadCountDto {
  count: number;
}
