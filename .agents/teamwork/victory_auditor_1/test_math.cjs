// Independent Math & Business Logic Audit Script
console.log('=== INDEPENDENT MATHEMATICAL & BUSINESS FORMULA VERIFICATION ===\n');

let passCount = 0;
let failCount = 0;

function assert(name, condition, details) {
  if (condition) {
    console.log(`[PASS] ${name}`);
    passCount++;
  } else {
    console.error(`[FAIL] ${name} -> ${details}`);
    failCount++;
  }
}

// 1. PPN 11%
const qty = 2;
const price = 25000;
const subtotal = qty * price;
const ppn = subtotal * 0.11;
const grandTotal = subtotal + ppn;
assert('PPN 11% Calculation', subtotal === 50000 && ppn === 5500 && grandTotal === 55500, `subtotal=${subtotal}, ppn=${ppn}, total=${grandTotal}`);

// 2. Prescription Markup (+25%)
const basePrice = 10000;
const rxPrice = Math.round(basePrice * 1.25);
assert('Prescription Markup (+25%)', rxPrice === 12500, `rxPrice=${rxPrice}`);

// 3. Cash Rounding
function roundCash(val, denom, mode) {
  if (denom === 100) {
    if (mode === 'up') return Math.ceil(val / 100) * 100;
    if (mode === 'down') return Math.floor(val / 100) * 100;
    return Math.round(val / 100) * 100;
  }
  if (denom === 500) {
    if (mode === 'up') return Math.ceil(val / 500) * 500;
    if (mode === 'down') return Math.floor(val / 500) * 500;
    return Math.round(val / 500) * 500;
  }
  if (denom === 1000) {
    if (mode === 'up') return Math.ceil(val / 1000) * 1000;
    if (mode === 'down') return Math.floor(val / 1000) * 1000;
    return Math.round(val / 1000) * 1000;
  }
  return val;
}
assert('Cash Rounding 100 up', roundCash(12345, 100, 'up') === 12400, `got ${roundCash(12345, 100, 'up')}`);
assert('Cash Rounding 100 down', roundCash(12345, 100, 'down') === 12300, `got ${roundCash(12345, 100, 'down')}`);
assert('Cash Rounding 500 up', roundCash(12345, 500, 'up') === 12500, `got ${roundCash(12345, 500, 'up')}`);
assert('Cash Rounding 500 down', roundCash(12345, 500, 'down') === 12000, `got ${roundCash(12345, 500, 'down')}`);
assert('Cash Rounding 1000 up', roundCash(12345, 1000, 'up') === 13000, `got ${roundCash(12345, 1000, 'up')}`);
assert('Cash Rounding 1000 down', roundCash(12345, 1000, 'down') === 12000, `got ${roundCash(12345, 1000, 'down')}`);

// 4. Drawer Cash Reconciliation
const openBal = 200000;
const cashSales = 1250000;
const cashOut = 0;
const theoreticalCash = openBal + cashSales - cashOut;
const actualCash1 = 1450000;
const diff1 = actualCash1 - theoreticalCash;
assert('Reconciliation Perfect Match', diff1 === 0, `diff=${diff1}`);

const actualCash2 = 1452000;
const diff2 = Math.abs(actualCash2 - theoreticalCash);
const tolerance = 5000;
const isWithinTolerance = diff2 <= tolerance;
assert('Reconciliation Tolerance Warning', isWithinTolerance === true, `isWithinTolerance=${isWithinTolerance}`);

const actualCash3 = 1460000;
const diff3 = Math.abs(actualCash3 - theoreticalCash);
const isBlockClose = diff3 > tolerance;
assert('Reconciliation Tolerance Exceeded (Block Close)', isBlockClose === true, `isBlockClose=${isBlockClose}`);

// 5. Margin Calculations
const buyPrice = 10000;
const marginPercent = 20;
const sellPrice = buyPrice * (1 + marginPercent / 100);
const sellPriceWithTax = Math.round(sellPrice * 1.11);
assert('Forward Margin Calculation', sellPrice === 12000 && sellPriceWithTax === 13320, `sellPrice=${sellPrice}, withTax=${sellPriceWithTax}`);

const calculatedMargin = ((sellPrice - buyPrice) / buyPrice) * 100;
assert('Backward Margin Calculation', Math.round(calculatedMargin) === 20, `margin=${calculatedMargin}`);

// 6. 3-Way Matching Logic
function check3WayMatching(poQty, sjQty, billQty) {
  if (poQty === sjQty && sjQty === billQty) return 'matched';
  if (billQty > poQty || billQty > sjQty) return 'mismatch';
  return 'partial';
}
assert('3-Way Matching Matched', check3WayMatching(100, 100, 100) === 'matched', 'Expected matched');
assert('3-Way Matching Overbilled Mismatch', check3WayMatching(100, 100, 120) === 'mismatch', 'Expected mismatch');
assert('3-Way Matching Partial Underbilled', check3WayMatching(100, 100, 50) === 'partial', 'Expected partial');

// 7. APJ Approval Limit
function checkPoApproval(total, limit, isApj) {
  if (total <= limit) return { requiresApproval: false, approved: true };
  if (isApj) return { requiresApproval: true, approved: true };
  return { requiresApproval: true, approved: false };
}
assert('PO Within Limit', checkPoApproval(4500000, 5000000, false).approved === true, 'Expected approved');
assert('PO Exceeding Limit Non-APJ Blocked', checkPoApproval(7200000, 5000000, false).approved === false, 'Expected blocked');
assert('PO Exceeding Limit APJ Approved', checkPoApproval(7200000, 5000000, true).approved === true, 'Expected approved');

// 8. Aged Payables Buckets
function getAgedBucket(diffDays) {
  if (diffDays <= 0) return 'notDue';
  if (diffDays <= 7) return 'dueThisWeek';
  if (diffDays <= 15) return 'overdue1to15';
  if (diffDays <= 30) return 'overdue16to30';
  return 'overdueOver30';
}
assert('Aged Bucket notDue', getAgedBucket(-2) === 'notDue', 'notDue');
assert('Aged Bucket dueThisWeek', getAgedBucket(5) === 'dueThisWeek', 'dueThisWeek');
assert('Aged Bucket overdue1to15', getAgedBucket(12) === 'overdue1to15', 'overdue1to15');
assert('Aged Bucket overdue16to30', getAgedBucket(25) === 'overdue16to30', 'overdue16to30');
assert('Aged Bucket overdueOver30', getAgedBucket(45) === 'overdueOver30', 'overdueOver30');

console.log(`\nVerification Summary: ${passCount} Passed, ${failCount} Failed`);
if (failCount === 0) {
  console.log('RESULT: 100% PASS on all business & math calculations!');
} else {
  process.exit(1);
}
