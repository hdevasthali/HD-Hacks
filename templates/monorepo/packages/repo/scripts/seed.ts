/**
 * Seed script for Budget Builder 2.0 prototype.
 *
 * Run with:
 *   bun --env-file=../../.env run scripts/seed.ts
 *
 * Or from monorepo root:
 *   bun run db:seed
 */

import pg from 'pg';

const { Client } = pg;

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------

const ENTITY_ID = '41e88ec4-a27c-445e-8c49-e7355f3c8851';
const ACTOR_ID = '00000000-0000-0000-0000-000000000001';
const NOW = new Date().toISOString();

// Helper: deterministic UUIDs using a readable pattern.
// makeUuid('seg', 1) => '00000000-0000-0000-0001-000000000001'
function makeUuid(prefix: string, index: number): string {
  const prefixMap: Record<string, string> = {
    seg: '0001',
    segcode: '0002',
    dept: '0003',
    account: '0004',
    accseg: '0005',
    fy: '0006',
    fp: '0007',
    budget: '0008',
    lineitem: '0009',
    position: '000a',
    approval: '000b',
    comment: '000c',
    glbal: '000d',
  };
  const p = prefixMap[prefix] || '0000';
  const idx = index.toString().padStart(12, '0');
  return `00000000-0000-0000-${p}-${idx}`;
}

// ---------------------------------------------------------------------------
// Data Definitions
// ---------------------------------------------------------------------------

// -- Segments --
const SEGMENT_FUND_ID = makeUuid('seg', 1);
const SEGMENT_DEPT_ID = makeUuid('seg', 2);
const SEGMENT_OBJ_ID = makeUuid('seg', 3);

const segments = [
  {
    id: SEGMENT_FUND_ID,
    displayName: 'Fund',
    shortLabel: 'FUND',
    order: 1,
    separator: '-',
    dataFormat: 'Alphanumeric',
    maxLength: 3,
  },
  {
    id: SEGMENT_DEPT_ID,
    displayName: 'Department',
    shortLabel: 'DEPT',
    order: 2,
    separator: '-',
    dataFormat: 'Numeric',
    maxLength: 4,
  },
  {
    id: SEGMENT_OBJ_ID,
    displayName: 'Object Code',
    shortLabel: 'OBJ',
    order: 3,
    separator: '',
    dataFormat: 'Numeric',
    maxLength: 4,
  },
];

// -- Segment Codes --
let segCodeIdx = 0;

interface SegmentCode {
  id: string;
  segmentId: string;
  segmentCode: string;
  description: string;
  objectCodeType: string | null;
}

const fundCodes: SegmentCode[] = [
  { code: '100', desc: 'General Fund' },
  { code: '200', desc: 'Special Revenue Fund' },
  { code: '300', desc: 'Capital Projects Fund' },
  { code: '500', desc: 'Water Enterprise Fund' },
].map((f) => ({
  id: makeUuid('segcode', ++segCodeIdx),
  segmentId: SEGMENT_FUND_ID,
  segmentCode: f.code,
  description: f.desc,
  objectCodeType: null,
}));

const deptCodes: SegmentCode[] = [
  { code: '1100', desc: 'City Manager' },
  { code: '1200', desc: 'Finance' },
  { code: '2100', desc: 'Police' },
  { code: '2200', desc: 'Fire' },
  { code: '3100', desc: 'Public Works' },
  { code: '3200', desc: 'Parks & Recreation' },
  { code: '4100', desc: 'Information Technology' },
  { code: '4200', desc: 'Human Resources' },
].map((d) => ({
  id: makeUuid('segcode', ++segCodeIdx),
  segmentId: SEGMENT_DEPT_ID,
  segmentCode: d.code,
  description: d.desc,
  objectCodeType: null,
}));

const objCodes: SegmentCode[] = [
  { code: '3100', desc: 'Property Tax', type: 'Revenues' },
  { code: '3200', desc: 'Sales Tax', type: 'Revenues' },
  { code: '3300', desc: 'Fees & Permits', type: 'Revenues' },
  { code: '3400', desc: 'Intergovernmental', type: 'Revenues' },
  { code: '4100', desc: 'Salaries & Wages', type: 'Expenditures' },
  { code: '4200', desc: 'Employee Benefits', type: 'Expenditures' },
  { code: '5100', desc: 'Supplies', type: 'Expenditures' },
  { code: '5200', desc: 'Equipment', type: 'Expenditures' },
  { code: '5300', desc: 'Contractual Services', type: 'Expenditures' },
  { code: '5400', desc: 'Utilities', type: 'Expenditures' },
  { code: '6100', desc: 'Capital Outlay', type: 'Expenditures' },
].map((o) => ({
  id: makeUuid('segcode', ++segCodeIdx),
  segmentId: SEGMENT_OBJ_ID,
  segmentCode: o.code,
  description: o.desc,
  objectCodeType: o.type,
}));

const allSegmentCodes = [...fundCodes, ...deptCodes, ...objCodes];

// Quick lookup helpers
function fundCodeById(code: string) {
  return fundCodes.find((f) => f.segmentCode === code)!;
}
function deptCodeById(code: string) {
  return deptCodes.find((d) => d.segmentCode === code)!;
}
function objCodeById(code: string) {
  return objCodes.find((o) => o.segmentCode === code)!;
}

// -- Departments --
let deptIdx = 0;
const departmentRows = deptCodes.map((dc) => ({
  id: makeUuid('dept', ++deptIdx),
  code: dc.segmentCode,
  name: dc.description,
}));

function deptById(code: string) {
  return departmentRows.find((d) => d.code === code)!;
}

// -- CoA Accounts --
// Build all General Fund + each dept + each expenditure object code
// Plus a handful of revenue accounts for General Fund + Finance dept

const expenditureObjCodes = objCodes.filter(
  (o) => o.objectCodeType === 'Expenditures',
);
const revenueObjCodes = objCodes.filter(
  (o) => o.objectCodeType === 'Revenues',
);

interface Account {
  id: string;
  accountUuid: string;
  formatted: string;
  compressed: string;
  fundCodeId: string;
  objectCodeId: string;
  orgUnitId: string;
  description: string;
  fundCode: string;
  deptCode: string;
  objCode: string;
}

let acctIdx = 0;
const accounts: Account[] = [];

// General Fund expenditure accounts for every department
for (const dc of deptCodes) {
  for (const oc of expenditureObjCodes) {
    acctIdx++;
    const formatted = `100-${dc.segmentCode}-${oc.segmentCode}`;
    const compressed = `100${dc.segmentCode}${oc.segmentCode}`;
    accounts.push({
      id: makeUuid('account', acctIdx),
      accountUuid: makeUuid('account', acctIdx),
      formatted,
      compressed,
      fundCodeId: fundCodeById('100').id,
      objectCodeId: oc.id,
      orgUnitId: dc.id,
      description: `${dc.description} - ${oc.description}`,
      fundCode: '100',
      deptCode: dc.segmentCode,
      objCode: oc.segmentCode,
    });
  }
}

// Revenue accounts: General Fund + Finance dept (1200)
for (const rc of revenueObjCodes) {
  acctIdx++;
  const formatted = `100-1200-${rc.segmentCode}`;
  const compressed = `1001200${rc.segmentCode}`;
  accounts.push({
    id: makeUuid('account', acctIdx),
    accountUuid: makeUuid('account', acctIdx),
    formatted,
    compressed,
    fundCodeId: fundCodeById('100').id,
    objectCodeId: rc.id,
    orgUnitId: deptCodeById('1200').id,
    description: `Finance - ${rc.description}`,
    fundCode: '100',
    deptCode: '1200',
    objCode: rc.segmentCode,
  });
}

// A few Capital Projects Fund accounts
const capitalDepts = ['3100', '3200', '4100'];
for (const dc of capitalDepts) {
  acctIdx++;
  const formatted = `300-${dc}-6100`;
  const compressed = `300${dc}6100`;
  accounts.push({
    id: makeUuid('account', acctIdx),
    accountUuid: makeUuid('account', acctIdx),
    formatted,
    compressed,
    fundCodeId: fundCodeById('300').id,
    objectCodeId: objCodeById('6100').id,
    orgUnitId: deptCodeById(dc).id,
    description: `Capital Projects - ${deptCodeById(dc).description} - Capital Outlay`,
    fundCode: '300',
    deptCode: dc,
    objCode: '6100',
  });
}

function accountLookup(fund: string, dept: string, obj: string) {
  return accounts.find(
    (a) => a.fundCode === fund && a.deptCode === dept && a.objCode === obj,
  )!;
}

// -- Fiscal Years --
const FY2025_ID = makeUuid('fy', 1);
const FY2026_ID = makeUuid('fy', 2);

// -- Fiscal Periods --
const monthNames = [
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
];

interface FiscalPeriod {
  id: string;
  fiscalYearId: string;
  periodName: string;
  periodType: string;
  startDate: string;
  endDate: string;
  glStatus: string;
  monthIndex: number; // 0-based within the FY (Jul=0..Jun=11)
}

let fpIdx = 0;
const fy2025Periods: FiscalPeriod[] = [];
const fy2026Periods: FiscalPeriod[] = [];

// FY2025: Jul 2024 - Jun 2025, all Closed
for (let i = 0; i < 12; i++) {
  fpIdx++;
  const year = i < 6 ? 2024 : 2025;
  const month = ((i + 6) % 12) + 1; // Jul=7..Jun=6
  const startDate = new Date(Date.UTC(year, month - 1, 1));
  const endDate = new Date(Date.UTC(year, month, 0, 23, 59, 59)); // last day of month
  fy2025Periods.push({
    id: makeUuid('fp', fpIdx),
    fiscalYearId: FY2025_ID,
    periodName: `${monthNames[i]} ${year}`,
    periodType: 'Normal',
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString(),
    glStatus: 'Closed',
    monthIndex: i,
  });
}
// FY2025 adjustment period
fpIdx++;
fy2025Periods.push({
  id: makeUuid('fp', fpIdx),
  fiscalYearId: FY2025_ID,
  periodName: 'FY2025 Adjustment',
  periodType: 'Adjustment',
  startDate: new Date(Date.UTC(2025, 5, 30)).toISOString(),
  endDate: new Date(Date.UTC(2025, 5, 30, 23, 59, 59)).toISOString(),
  glStatus: 'Closed',
  monthIndex: 12,
});

// FY2026: Jul 2025 - Jun 2026, first 9 Closed, last 3 Open
for (let i = 0; i < 12; i++) {
  fpIdx++;
  const year = i < 6 ? 2025 : 2026;
  const month = ((i + 6) % 12) + 1;
  const startDate = new Date(Date.UTC(year, month - 1, 1));
  const endDate = new Date(Date.UTC(year, month, 0, 23, 59, 59));
  fy2026Periods.push({
    id: makeUuid('fp', fpIdx),
    fiscalYearId: FY2026_ID,
    periodName: `${monthNames[i]} ${year}`,
    periodType: 'Normal',
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString(),
    glStatus: i < 9 ? 'Closed' : 'Open',
    monthIndex: i,
  });
}

const allPeriods = [...fy2025Periods, ...fy2026Periods];

// -- Budgets --
const BUDGET_FY25_ADOPTED_ID = makeUuid('budget', 1);
const BUDGET_FY26_PROPOSED_ID = makeUuid('budget', 2);
const BUDGET_FY26_CAPITAL_ID = makeUuid('budget', 3);

const budgetRows = [
  {
    id: BUDGET_FY25_ADOPTED_ID,
    fiscalYear: 2025,
    name: 'FY2025 Adopted Budget',
    status: 'Approved',
    budgetType: 'Operating',
    description: 'Adopted operating budget for fiscal year 2025',
  },
  {
    id: BUDGET_FY26_PROPOSED_ID,
    fiscalYear: 2026,
    name: 'FY2026 Proposed Budget',
    status: 'Draft',
    budgetType: 'Operating',
    description: 'Proposed operating budget for fiscal year 2026',
  },
  {
    id: BUDGET_FY26_CAPITAL_ID,
    fiscalYear: 2026,
    name: 'FY2026 Capital Budget',
    status: 'Submitted',
    budgetType: 'Capital',
    description: 'Capital improvement budget for fiscal year 2026',
  },
];

// -- Line Items for FY2026 Proposed Budget --
// Amounts per department + object code
// priorYearBudget ~ similar (within +-5%), priorYearActual varies by dept

interface LineItemDef {
  deptCode: string;
  objCode: string;
  amount: number;
  priorBudgetFactor: number; // multiply amount by this for prior year budget
  priorActualFactor: number; // multiply amount by this for prior year actual
  justification: string | null;
  priority: string | null;
}

const lineItemDefs: LineItemDef[] = [
  // Police (2100) - over by 3% actual
  { deptCode: '2100', objCode: '4100', amount: 4200000, priorBudgetFactor: 0.97, priorActualFactor: 1.03, justification: 'Includes step increases and 3 new hires', priority: 'Critical' },
  { deptCode: '2100', objCode: '4200', amount: 1680000, priorBudgetFactor: 0.96, priorActualFactor: 1.02, justification: null, priority: 'Critical' },
  { deptCode: '2100', objCode: '5100', amount: 85000, priorBudgetFactor: 0.98, priorActualFactor: 1.01, justification: null, priority: 'Medium' },
  { deptCode: '2100', objCode: '5200', amount: 120000, priorBudgetFactor: 0.95, priorActualFactor: 1.05, justification: 'Body camera replacement program', priority: 'High' },
  { deptCode: '2100', objCode: '5300', amount: 95000, priorBudgetFactor: 0.97, priorActualFactor: 1.04, justification: null, priority: 'Medium' },

  // Fire (2200) - slightly over by 2%
  { deptCode: '2200', objCode: '4100', amount: 3800000, priorBudgetFactor: 0.96, priorActualFactor: 1.02, justification: 'Includes overtime for wildfire season coverage', priority: 'Critical' },
  { deptCode: '2200', objCode: '4200', amount: 1520000, priorBudgetFactor: 0.97, priorActualFactor: 1.01, justification: null, priority: 'Critical' },
  { deptCode: '2200', objCode: '5100', amount: 75000, priorBudgetFactor: 0.98, priorActualFactor: 0.99, justification: null, priority: 'Medium' },
  { deptCode: '2200', objCode: '5200', amount: 200000, priorBudgetFactor: 0.93, priorActualFactor: 1.08, justification: 'SCBA replacement required by NFPA standards', priority: 'High' },
  { deptCode: '2200', objCode: '5300', amount: 45000, priorBudgetFactor: 0.97, priorActualFactor: 0.98, justification: null, priority: 'Low' },

  // Public Works (3100) - on budget
  { deptCode: '3100', objCode: '4100', amount: 1200000, priorBudgetFactor: 0.98, priorActualFactor: 1.00, justification: null, priority: 'High' },
  { deptCode: '3100', objCode: '4200', amount: 480000, priorBudgetFactor: 0.97, priorActualFactor: 1.00, justification: null, priority: 'High' },
  { deptCode: '3100', objCode: '5100', amount: 150000, priorBudgetFactor: 0.95, priorActualFactor: 1.02, justification: 'Increased material costs for road repairs', priority: 'Medium' },
  { deptCode: '3100', objCode: '5200', amount: 95000, priorBudgetFactor: 0.96, priorActualFactor: 0.97, justification: null, priority: 'Medium' },
  { deptCode: '3100', objCode: '5300', amount: 350000, priorBudgetFactor: 0.94, priorActualFactor: 1.01, justification: 'Includes new street sweeping contract', priority: 'High' },
  { deptCode: '3100', objCode: '5400', amount: 280000, priorBudgetFactor: 0.97, priorActualFactor: 1.03, justification: 'Streetlight electricity costs rising', priority: 'Medium' },

  // Parks & Recreation (3200) - under by 2%
  { deptCode: '3200', objCode: '4100', amount: 800000, priorBudgetFactor: 0.98, priorActualFactor: 0.98, justification: null, priority: 'High' },
  { deptCode: '3200', objCode: '4200', amount: 320000, priorBudgetFactor: 0.97, priorActualFactor: 0.98, justification: null, priority: 'High' },
  { deptCode: '3200', objCode: '5100', amount: 95000, priorBudgetFactor: 0.96, priorActualFactor: 0.95, justification: 'Seasonal materials for summer programs', priority: 'Medium' },
  { deptCode: '3200', objCode: '5200', amount: 45000, priorBudgetFactor: 0.95, priorActualFactor: 0.92, justification: null, priority: 'Low' },
  { deptCode: '3200', objCode: '5300', amount: 65000, priorBudgetFactor: 0.97, priorActualFactor: 0.97, justification: null, priority: 'Medium' },
  { deptCode: '3200', objCode: '5400', amount: 120000, priorBudgetFactor: 0.98, priorActualFactor: 1.01, justification: null, priority: 'Medium' },

  // Finance (1200) - on budget
  { deptCode: '1200', objCode: '4100', amount: 950000, priorBudgetFactor: 0.97, priorActualFactor: 1.00, justification: null, priority: 'High' },
  { deptCode: '1200', objCode: '4200', amount: 380000, priorBudgetFactor: 0.96, priorActualFactor: 1.00, justification: null, priority: 'High' },
  { deptCode: '1200', objCode: '5100', amount: 25000, priorBudgetFactor: 0.98, priorActualFactor: 0.96, justification: null, priority: 'Low' },
  { deptCode: '1200', objCode: '5300', amount: 180000, priorBudgetFactor: 0.95, priorActualFactor: 0.99, justification: 'Annual audit and ERP maintenance', priority: 'High' },

  // Information Technology (4100) - under by 8%
  { deptCode: '4100', objCode: '4100', amount: 1100000, priorBudgetFactor: 0.96, priorActualFactor: 0.92, justification: null, priority: 'High' },
  { deptCode: '4100', objCode: '4200', amount: 440000, priorBudgetFactor: 0.97, priorActualFactor: 0.93, justification: null, priority: 'High' },
  { deptCode: '4100', objCode: '5200', amount: 350000, priorBudgetFactor: 0.93, priorActualFactor: 0.88, justification: 'Includes server refresh per 3-year replacement cycle', priority: 'Critical' },
  { deptCode: '4100', objCode: '5300', amount: 500000, priorBudgetFactor: 0.94, priorActualFactor: 0.90, justification: 'Cloud services, cybersecurity tools, managed services', priority: 'Critical' },

  // Human Resources (4200) - slightly under by 3%
  { deptCode: '4200', objCode: '4100', amount: 600000, priorBudgetFactor: 0.98, priorActualFactor: 0.97, justification: null, priority: 'High' },
  { deptCode: '4200', objCode: '4200', amount: 240000, priorBudgetFactor: 0.97, priorActualFactor: 0.97, justification: null, priority: 'High' },
  { deptCode: '4200', objCode: '5100', amount: 15000, priorBudgetFactor: 0.98, priorActualFactor: 0.95, justification: null, priority: 'Low' },
  { deptCode: '4200', objCode: '5300', amount: 85000, priorBudgetFactor: 0.96, priorActualFactor: 0.94, justification: 'Background check services and job board subscriptions', priority: 'Medium' },

  // City Manager (1100) - on budget
  { deptCode: '1100', objCode: '4100', amount: 450000, priorBudgetFactor: 0.97, priorActualFactor: 1.00, justification: null, priority: 'Critical' },
  { deptCode: '1100', objCode: '4200', amount: 180000, priorBudgetFactor: 0.96, priorActualFactor: 1.00, justification: null, priority: 'Critical' },
  { deptCode: '1100', objCode: '5300', amount: 120000, priorBudgetFactor: 0.95, priorActualFactor: 1.01, justification: 'Legal and consulting services', priority: 'High' },
];

let lineItemIdx = 0;
const lineItems = lineItemDefs.map((li) => {
  lineItemIdx++;
  const acct = accountLookup('100', li.deptCode, li.objCode);
  const priorBudget = Math.round(li.amount * li.priorBudgetFactor);
  const priorActual = Math.round(li.amount * li.priorActualFactor);
  return {
    id: makeUuid('lineitem', lineItemIdx),
    budgetId: BUDGET_FY26_PROPOSED_ID,
    departmentId: deptById(li.deptCode).id,
    fundSegmentCodeId: fundCodeById('100').id,
    coaAccountId: acct.id,
    accountSegmentFormatted: acct.formatted,
    description: `${deptById(li.deptCode).name} - ${objCodeById(li.objCode).description}`,
    amount: li.amount.toFixed(2),
    priorYearActual: priorActual.toFixed(2),
    priorYearBudget: priorBudget.toFixed(2),
    justification: li.justification,
    priority: li.priority,
    status: 'Draft',
    // keep refs for GL balances
    _deptCode: li.deptCode,
    _objCode: li.objCode,
    _amount: li.amount,
    _priorBudget: priorBudget,
  };
});

// -- Positions --

interface PositionDef {
  deptCode: string;
  title: string;
  code: string;
  salary: number;
  fte: number;
  status: string;
}

const positionDefs: PositionDef[] = [
  // Police
  { deptCode: '2100', title: 'Police Officer', code: 'PD-001', salary: 75000, fte: 1.0, status: 'Filled' },
  { deptCode: '2100', title: 'Police Officer', code: 'PD-002', salary: 75000, fte: 1.0, status: 'Filled' },
  { deptCode: '2100', title: 'Police Officer', code: 'PD-003', salary: 75000, fte: 1.0, status: 'Filled' },
  { deptCode: '2100', title: 'Police Officer', code: 'PD-004', salary: 75000, fte: 1.0, status: 'Filled' },
  { deptCode: '2100', title: 'Police Officer', code: 'PD-005', salary: 75000, fte: 1.0, status: 'Filled' },
  { deptCode: '2100', title: 'Police Sergeant', code: 'PD-006', salary: 95000, fte: 1.0, status: 'Filled' },
  { deptCode: '2100', title: 'Detective', code: 'PD-007', salary: 85000, fte: 1.0, status: 'Vacant' },

  // Fire
  { deptCode: '2200', title: 'Firefighter', code: 'FD-001', salary: 70000, fte: 1.0, status: 'Filled' },
  { deptCode: '2200', title: 'Firefighter', code: 'FD-002', salary: 70000, fte: 1.0, status: 'Filled' },
  { deptCode: '2200', title: 'Firefighter', code: 'FD-003', salary: 70000, fte: 1.0, status: 'Filled' },
  { deptCode: '2200', title: 'Firefighter', code: 'FD-004', salary: 70000, fte: 1.0, status: 'Filled' },
  { deptCode: '2200', title: 'Fire Captain', code: 'FD-005', salary: 90000, fte: 1.0, status: 'Filled' },
  { deptCode: '2200', title: 'Paramedic', code: 'FD-006', salary: 65000, fte: 1.0, status: 'NewRequest' },

  // Public Works
  { deptCode: '3100', title: 'Maintenance Worker', code: 'PW-001', salary: 55000, fte: 1.0, status: 'Filled' },
  { deptCode: '3100', title: 'Maintenance Worker', code: 'PW-002', salary: 55000, fte: 1.0, status: 'Filled' },
  { deptCode: '3100', title: 'Maintenance Worker', code: 'PW-003', salary: 55000, fte: 1.0, status: 'Filled' },
  { deptCode: '3100', title: 'Public Works Supervisor', code: 'PW-004', salary: 72000, fte: 1.0, status: 'Filled' },
  { deptCode: '3100', title: 'Equipment Operator', code: 'PW-005', salary: 60000, fte: 1.0, status: 'Vacant' },

  // Parks & Recreation
  { deptCode: '3200', title: 'Groundskeeper', code: 'PR-001', salary: 45000, fte: 1.0, status: 'Filled' },
  { deptCode: '3200', title: 'Groundskeeper', code: 'PR-002', salary: 45000, fte: 1.0, status: 'Filled' },
  { deptCode: '3200', title: 'Recreation Coordinator', code: 'PR-003', salary: 52000, fte: 1.0, status: 'NewRequest' },

  // Finance
  { deptCode: '1200', title: 'Accountant', code: 'FN-001', salary: 68000, fte: 1.0, status: 'Filled' },
  { deptCode: '1200', title: 'Accountant', code: 'FN-002', salary: 68000, fte: 1.0, status: 'Filled' },
  { deptCode: '1200', title: 'Budget Analyst', code: 'FN-003', salary: 72000, fte: 1.0, status: 'Filled' },

  // IT
  { deptCode: '4100', title: 'Software Developer', code: 'IT-001', salary: 95000, fte: 1.0, status: 'Filled' },
  { deptCode: '4100', title: 'Software Developer', code: 'IT-002', salary: 95000, fte: 1.0, status: 'Filled' },
  { deptCode: '4100', title: 'Systems Administrator', code: 'IT-003', salary: 85000, fte: 1.0, status: 'Filled' },
  { deptCode: '4100', title: 'Security Analyst', code: 'IT-004', salary: 90000, fte: 1.0, status: 'NewRequest' },

  // HR
  { deptCode: '4200', title: 'HR Specialist', code: 'HR-001', salary: 62000, fte: 1.0, status: 'Filled' },
  { deptCode: '4200', title: 'Recruiter', code: 'HR-002', salary: 58000, fte: 1.0, status: 'Vacant' },

  // City Manager
  { deptCode: '1100', title: 'City Manager', code: 'CM-001', salary: 145000, fte: 1.0, status: 'Filled' },
  { deptCode: '1100', title: 'Executive Assistant', code: 'CM-002', salary: 65000, fte: 1.0, status: 'Filled' },
];

let posIdx = 0;
const positionRows = positionDefs.map((p) => {
  posIdx++;
  const benefits = Math.round(p.salary * 0.4);
  return {
    id: makeUuid('position', posIdx),
    budgetId: BUDGET_FY26_PROPOSED_ID,
    departmentId: deptById(p.deptCode).id,
    positionTitle: p.title,
    positionCode: p.code,
    salary: p.salary.toFixed(2),
    benefits: benefits.toFixed(2),
    fte: p.fte.toFixed(2),
    status: p.status,
  };
});

// -- Approvals (for FY2026 Capital Budget) --

const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString();

const approvalRows = [
  {
    id: makeUuid('approval', 1),
    budgetId: BUDGET_FY26_CAPITAL_ID,
    lineItemId: null,
    approverId: ACTOR_ID,
    level: 'Department',
    status: 'Approved',
    comments: 'Department review complete. All capital requests justified.',
    decidedAt: threeDaysAgo,
  },
  {
    id: makeUuid('approval', 2),
    budgetId: BUDGET_FY26_CAPITAL_ID,
    lineItemId: null,
    approverId: ACTOR_ID,
    level: 'Finance',
    status: 'Pending',
    comments: null,
    decidedAt: null,
  },
  {
    id: makeUuid('approval', 3),
    budgetId: BUDGET_FY26_CAPITAL_ID,
    lineItemId: null,
    approverId: ACTOR_ID,
    level: 'Executive',
    status: 'Pending',
    comments: null,
    decidedAt: null,
  },
];

// -- Comments --

// Find specific line item IDs for comments
function findLineItem(deptCode: string, objCode: string) {
  return lineItems.find(
    (li) => li._deptCode === deptCode && li._objCode === objCode,
  )!;
}

const commentRows = [
  {
    id: makeUuid('comment', 1),
    lineItemId: findLineItem('2100', '4100').id, // Police Salaries
    userId: ACTOR_ID,
    comment:
      'Overtime costs projected 5% higher due to staffing shortages. Three officers retired in Q2 and replacements are still in academy.',
    parentCommentId: null,
  },
  {
    id: makeUuid('comment', 2),
    lineItemId: findLineItem('4100', '5200').id, // IT Equipment
    userId: ACTOR_ID,
    comment:
      'Includes server refresh per 3-year replacement cycle. Current servers purchased in FY2023 are approaching end-of-warranty.',
    parentCommentId: null,
  },
  {
    id: makeUuid('comment', 3),
    lineItemId: findLineItem('3200', '5100').id, // Parks Supplies
    userId: ACTOR_ID,
    comment:
      'Seasonal materials for summer programs. Includes playground mulch, sports field supplies, and community event materials.',
    parentCommentId: null,
  },
  {
    id: makeUuid('comment', 4),
    lineItemId: findLineItem('2200', '5200').id, // Fire Equipment
    userId: ACTOR_ID,
    comment:
      'SCBA units must be replaced to maintain NFPA 1981 compliance. Current units are 10 years old.',
    parentCommentId: null,
  },
];

// -- GL Balances --
// For each line item account in FY2026, create balance records for the 9 closed periods.
// Seasonal variation patterns per department.

interface SeasonalPattern {
  // 12 monthly multipliers (Jul=0 .. Jun=11) relative to a flat 1/12 baseline
  weights: number[];
}

const seasonalPatterns: Record<string, SeasonalPattern> = {
  // Police: steady, slight overtime bump in summer
  '2100': {
    weights: [1.02, 1.04, 1.03, 1.0, 0.98, 1.05, 0.97, 0.96, 0.98, 1.0, 1.0, 0.97],
  },
  // Fire: seasonal spike in summer (wildfire season Jul-Sep)
  '2200': {
    weights: [1.15, 1.2, 1.12, 0.95, 0.88, 0.85, 0.9, 0.88, 0.92, 0.95, 1.0, 1.05],
  },
  // Public Works: heavy in winter (Dec-Feb), light in summer
  '3100': {
    weights: [0.85, 0.82, 0.9, 0.95, 1.1, 1.25, 1.2, 1.15, 1.0, 0.92, 0.88, 0.85],
  },
  // Parks: heavy in spring/summer
  '3200': {
    weights: [1.15, 1.2, 1.1, 0.95, 0.85, 0.78, 0.82, 0.88, 1.05, 1.1, 1.15, 1.08],
  },
  // Finance: relatively flat with spikes around audit season (Oct-Nov) and year-end (Jun)
  '1200': {
    weights: [0.95, 0.92, 0.95, 1.1, 1.12, 1.05, 0.98, 0.95, 0.92, 0.98, 1.0, 1.1],
  },
  // IT: lumpy - big equipment purchases in Q2 (Oct-Dec)
  '4100': {
    weights: [0.85, 0.88, 0.9, 1.2, 1.25, 1.18, 0.92, 0.88, 0.85, 0.9, 0.95, 1.0],
  },
  // HR: fairly flat
  '4200': {
    weights: [1.0, 1.02, 1.0, 0.98, 0.97, 0.98, 1.02, 1.03, 1.0, 0.98, 1.0, 1.02],
  },
  // City Manager: flat
  '1100': {
    weights: [1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0],
  },
};

interface GlBalanceRow {
  id: string;
  coaAccountId: string;
  fiscalPeriodId: string;
  adoptedBudgetNet: string;
  budgetAmendmentNet: string;
  actualsNet: string;
  ytdAdoptedBudget: string;
  ytdActuals: string;
}

let glBalIdx = 0;
const glBalanceRows: GlBalanceRow[] = [];

// Only generate for first 9 closed FY2026 periods
const closedFy2026Periods = fy2026Periods.filter((p) => p.glStatus === 'Closed');

for (const li of lineItems) {
  const pattern = seasonalPatterns[li._deptCode] || seasonalPatterns['1100'];
  const monthlyBudget = li._priorBudget / 12; // FY2025 adopted budget per month
  const annualAmount = li._amount;

  let ytdBudget = 0;
  let ytdActual = 0;

  for (const period of closedFy2026Periods) {
    glBalIdx++;
    const mi = period.monthIndex;
    const budgetThisMonth = monthlyBudget;
    // Actuals: use the current year amount (which is what we'd expect to spend),
    // distributed with seasonal weighting and slight randomness
    const baseMonthly = annualAmount / 12;
    const weight = pattern.weights[mi];
    // Add a small pseudo-random perturbation using the index
    const jitter = 1.0 + ((((glBalIdx * 7 + mi * 13) % 100) - 50) / 5000);
    const actualsThisMonth = Math.round(baseMonthly * weight * jitter * 100) / 100;

    ytdBudget += budgetThisMonth;
    ytdActual += actualsThisMonth;

    glBalanceRows.push({
      id: makeUuid('glbal', glBalIdx),
      coaAccountId: li.coaAccountId,
      fiscalPeriodId: period.id,
      adoptedBudgetNet: budgetThisMonth.toFixed(2),
      budgetAmendmentNet: '0.00',
      actualsNet: actualsThisMonth.toFixed(2),
      ytdAdoptedBudget: ytdBudget.toFixed(2),
      ytdActuals: ytdActual.toFixed(2),
    });
  }
}

// ---------------------------------------------------------------------------
// Database Connection & Execution
// ---------------------------------------------------------------------------

async function main() {
  const client = new Client({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 5434,
    database: process.env.DB_DATABASE || 'budget_builder',
    user: process.env.DB_USERNAME || 'template-monorepo',
    password: process.env.DB_PASSWORD || 'template-monorepo',
    ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
  });

  await client.connect();
  console.log('Connected to database.');

  // Bypass RLS for seeding
  await client.query("SET app.bypass_rls = 'true'");

  try {
    await client.query('BEGIN');

    // -----------------------------------------------------------------------
    // Truncate all tables (respecting FK order)
    // -----------------------------------------------------------------------
    console.log('Truncating all tables...');
    await client.query(`
      TRUNCATE TABLE
        line_item_comments,
        gl_journal_entry_lines,
        gl_journal_entries,
        gl_balances,
        budget_approvals,
        budget_positions,
        budget_line_items,
        budgets,
        coa_account_segments,
        coa_accounts,
        coa_segment_codes,
        coa_segments,
        fiscal_periods,
        fiscal_years,
        departments,
        entities
      CASCADE
    `);

    // -----------------------------------------------------------------------
    // 1. Entity
    // -----------------------------------------------------------------------
    console.log('Seeding entity...');
    await client.query(
      `INSERT INTO entities (id, name, disabled, created_by, created_at, updated_by, updated_at)
       VALUES ($1, $2, false, $3, $4, $3, $4)`,
      [ENTITY_ID, 'City of Oakridge', ACTOR_ID, NOW],
    );

    // -----------------------------------------------------------------------
    // 2. CoA Segments
    // -----------------------------------------------------------------------
    console.log('Seeding CoA segments...');
    for (const seg of segments) {
      await client.query(
        `INSERT INTO coa_segments
         (id, entity_id, display_name, short_label, "order", separator, data_format, max_length, mandatory_for_coa, active, created_by, created_at, updated_by, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true, true, $9, $10, $9, $10)`,
        [
          seg.id,
          ENTITY_ID,
          seg.displayName,
          seg.shortLabel,
          seg.order,
          seg.separator,
          seg.dataFormat,
          seg.maxLength,
          ACTOR_ID,
          NOW,
        ],
      );
    }

    // -----------------------------------------------------------------------
    // 3. CoA Segment Codes
    // -----------------------------------------------------------------------
    console.log('Seeding CoA segment codes...');
    for (const sc of allSegmentCodes) {
      await client.query(
        `INSERT INTO coa_segment_codes
         (id, entity_id, segment_id, segment_code, object_code_type, description, active, created_by, created_at, updated_by, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, true, $7, $8, $7, $8)`,
        [
          sc.id,
          ENTITY_ID,
          sc.segmentId,
          sc.segmentCode,
          sc.objectCodeType,
          sc.description,
          ACTOR_ID,
          NOW,
        ],
      );
    }

    // -----------------------------------------------------------------------
    // 4. Departments
    // -----------------------------------------------------------------------
    console.log('Seeding departments...');
    for (const dept of departmentRows) {
      await client.query(
        `INSERT INTO departments
         (id, entity_id, code, name, parent_department_id, created_by, created_at, updated_by, updated_at)
         VALUES ($1, $2, $3, $4, NULL, $5, $6, $5, $6)`,
        [dept.id, ENTITY_ID, dept.code, dept.name, ACTOR_ID, NOW],
      );
    }

    // -----------------------------------------------------------------------
    // 5. CoA Accounts
    // -----------------------------------------------------------------------
    console.log(`Seeding ${accounts.length} CoA accounts...`);
    for (const acct of accounts) {
      await client.query(
        `INSERT INTO coa_accounts
         (id, entity_id, account_uuid, account_segment_formatted, account_segment_compressed,
          fund_code_id, object_code_id, org_unit_id, description, active,
          created_by, created_at, updated_by, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, true, $10, $11, $10, $11)`,
        [
          acct.id,
          ENTITY_ID,
          acct.accountUuid,
          acct.formatted,
          acct.compressed,
          acct.fundCodeId,
          acct.objectCodeId,
          acct.orgUnitId,
          acct.description,
          ACTOR_ID,
          NOW,
        ],
      );
    }

    // -----------------------------------------------------------------------
    // 6. CoA Account Segments (join table)
    // -----------------------------------------------------------------------
    console.log('Seeding CoA account segments...');
    let accSegIdx = 0;
    for (const acct of accounts) {
      // Each account has 3 segment codes: fund, dept, object
      const fundSc = fundCodes.find((f) => f.id === acct.fundCodeId)!;
      const deptSc = deptCodes.find((d) => d.id === acct.orgUnitId)!;
      const objSc = objCodes.find((o) => o.id === acct.objectCodeId)!;

      for (const sc of [fundSc, deptSc, objSc]) {
        accSegIdx++;
        await client.query(
          `INSERT INTO coa_account_segments
           (id, entity_id, account_id, segment_code_id, created_by, created_at, updated_by, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $5, $6)`,
          [
            makeUuid('accseg', accSegIdx),
            ENTITY_ID,
            acct.id,
            sc.id,
            ACTOR_ID,
            NOW,
          ],
        );
      }
    }

    // -----------------------------------------------------------------------
    // 7. Fiscal Years
    // -----------------------------------------------------------------------
    console.log('Seeding fiscal years...');
    await client.query(
      `INSERT INTO fiscal_years (id, entity_id, year, is_closed, created_by, created_at, updated_by, updated_at)
       VALUES ($1, $2, 2025, true, $3, $4, $3, $4)`,
      [FY2025_ID, ENTITY_ID, ACTOR_ID, NOW],
    );
    await client.query(
      `INSERT INTO fiscal_years (id, entity_id, year, is_closed, created_by, created_at, updated_by, updated_at)
       VALUES ($1, $2, 2026, false, $3, $4, $3, $4)`,
      [FY2026_ID, ENTITY_ID, ACTOR_ID, NOW],
    );

    // -----------------------------------------------------------------------
    // 8. Fiscal Periods
    // -----------------------------------------------------------------------
    console.log(`Seeding ${allPeriods.length} fiscal periods...`);
    for (const fp of allPeriods) {
      await client.query(
        `INSERT INTO fiscal_periods
         (id, entity_id, fiscal_year_id, period_name, period_type, start_date, end_date, gl_status,
          created_by, created_at, updated_by, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $9, $10)`,
        [
          fp.id,
          ENTITY_ID,
          fp.fiscalYearId,
          fp.periodName,
          fp.periodType,
          fp.startDate,
          fp.endDate,
          fp.glStatus,
          ACTOR_ID,
          NOW,
        ],
      );
    }

    // -----------------------------------------------------------------------
    // 9. Budgets
    // -----------------------------------------------------------------------
    console.log('Seeding budgets...');
    for (const b of budgetRows) {
      await client.query(
        `INSERT INTO budgets
         (id, entity_id, fiscal_year, name, status, budget_type, description, template_budget_id,
          created_by, created_at, updated_by, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, NULL, $8, $9, $8, $9)`,
        [
          b.id,
          ENTITY_ID,
          b.fiscalYear,
          b.name,
          b.status,
          b.budgetType,
          b.description,
          ACTOR_ID,
          NOW,
        ],
      );
    }

    // -----------------------------------------------------------------------
    // 10. Budget Line Items
    // -----------------------------------------------------------------------
    console.log(`Seeding ${lineItems.length} budget line items...`);
    for (const li of lineItems) {
      await client.query(
        `INSERT INTO budget_line_items
         (id, entity_id, budget_id, department_id, fund_segment_code_id, coa_account_id,
          account_segment_formatted, description, amount, prior_year_actual, prior_year_budget,
          justification, priority, status, created_by, created_at, updated_by, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $15, $16)`,
        [
          li.id,
          ENTITY_ID,
          li.budgetId,
          li.departmentId,
          li.fundSegmentCodeId,
          li.coaAccountId,
          li.accountSegmentFormatted,
          li.description,
          li.amount,
          li.priorYearActual,
          li.priorYearBudget,
          li.justification,
          li.priority,
          li.status,
          ACTOR_ID,
          NOW,
        ],
      );
    }

    // -----------------------------------------------------------------------
    // 11. Budget Positions
    // -----------------------------------------------------------------------
    console.log(`Seeding ${positionRows.length} budget positions...`);
    for (const pos of positionRows) {
      await client.query(
        `INSERT INTO budget_positions
         (id, entity_id, budget_id, department_id, position_title, position_code,
          salary, benefits, fte, status, created_by, created_at, updated_by, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $11, $12)`,
        [
          pos.id,
          ENTITY_ID,
          pos.budgetId,
          pos.departmentId,
          pos.positionTitle,
          pos.positionCode,
          pos.salary,
          pos.benefits,
          pos.fte,
          pos.status,
          ACTOR_ID,
          NOW,
        ],
      );
    }

    // -----------------------------------------------------------------------
    // 12. GL Balances
    // -----------------------------------------------------------------------
    console.log(`Seeding ${glBalanceRows.length} GL balance records...`);
    let glBatchCount = 0;
    for (const gb of glBalanceRows) {
      await client.query(
        `INSERT INTO gl_balances
         (id, entity_id, coa_account_id, fiscal_period_id,
          adopted_budget_net, budget_amendment_net, actuals_net,
          ytd_adopted_budget, ytd_actuals,
          created_by, created_at, updated_by, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $10, $11)`,
        [
          gb.id,
          ENTITY_ID,
          gb.coaAccountId,
          gb.fiscalPeriodId,
          gb.adoptedBudgetNet,
          gb.budgetAmendmentNet,
          gb.actualsNet,
          gb.ytdAdoptedBudget,
          gb.ytdActuals,
          ACTOR_ID,
          NOW,
        ],
      );
      glBatchCount++;
      if (glBatchCount % 50 === 0) {
        console.log(`  ... ${glBatchCount}/${glBalanceRows.length} GL balances inserted`);
      }
    }

    // -----------------------------------------------------------------------
    // 13. Budget Approvals
    // -----------------------------------------------------------------------
    console.log('Seeding budget approvals...');
    for (const ap of approvalRows) {
      await client.query(
        `INSERT INTO budget_approvals
         (id, entity_id, budget_id, line_item_id, approver_id, level, status, comments, decided_at,
          created_by, created_at, updated_by, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $10, $11)`,
        [
          ap.id,
          ENTITY_ID,
          ap.budgetId,
          ap.lineItemId,
          ap.approverId,
          ap.level,
          ap.status,
          ap.comments,
          ap.decidedAt,
          ACTOR_ID,
          NOW,
        ],
      );
    }

    // -----------------------------------------------------------------------
    // 14. Line Item Comments
    // -----------------------------------------------------------------------
    console.log('Seeding line item comments...');
    for (const c of commentRows) {
      await client.query(
        `INSERT INTO line_item_comments
         (id, entity_id, line_item_id, user_id, comment, parent_comment_id,
          created_by, created_at, updated_by, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $7, $8)`,
        [
          c.id,
          ENTITY_ID,
          c.lineItemId,
          c.userId,
          c.comment,
          c.parentCommentId,
          ACTOR_ID,
          NOW,
        ],
      );
    }

    await client.query('COMMIT');

    // -----------------------------------------------------------------------
    // Summary
    // -----------------------------------------------------------------------
    console.log('\n--- Seed Complete ---');
    console.log(`  Entity:              1  (City of Oakridge)`);
    console.log(`  CoA Segments:        ${segments.length}`);
    console.log(`  CoA Segment Codes:   ${allSegmentCodes.length}`);
    console.log(`  Departments:         ${departmentRows.length}`);
    console.log(`  CoA Accounts:        ${accounts.length}`);
    console.log(`  Account Segments:    ${accSegIdx}`);
    console.log(`  Fiscal Years:        2  (FY2025, FY2026)`);
    console.log(`  Fiscal Periods:      ${allPeriods.length}`);
    console.log(`  Budgets:             ${budgetRows.length}`);
    console.log(`  Line Items:          ${lineItems.length}`);
    console.log(`  Positions:           ${positionRows.length}`);
    console.log(`  GL Balances:         ${glBalanceRows.length}`);
    console.log(`  Approvals:           ${approvalRows.length}`);
    console.log(`  Comments:            ${commentRows.length}`);
    console.log(`\nTotal rows inserted:   ${
      1 +
      segments.length +
      allSegmentCodes.length +
      departmentRows.length +
      accounts.length +
      accSegIdx +
      2 +
      allPeriods.length +
      budgetRows.length +
      lineItems.length +
      positionRows.length +
      glBalanceRows.length +
      approvalRows.length +
      commentRows.length
    }`);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Seed failed, transaction rolled back:', err);
    process.exit(1);
  } finally {
    await client.end();
    console.log('Database connection closed.');
  }
}

main();
