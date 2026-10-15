/**
 * Verification script for OperoPOS Milestone 1 Business Logic & Calculations
 * Run with: node verify_logic.js
 */

import assert from "node:assert";

console.log("=== VERIFYING OPEROPOS MILESTONE 1 BUSINESS LOGIC ===");

// 1. POS Line Calculation & PPN 11%
function calcPosCart(items, taxRate = 11) {
  const subtotal = items.reduce((sum, item) => {
    const discountedPrice = item.unitPrice * (1 - item.discountPercent / 100);
    return sum + discountedPrice * item.qty;
  }, 0);
  const ppn = Math.round(subtotal * (taxRate / 100));
  const total = subtotal + ppn;
  return { subtotal, ppn, total };
}

const cartSample = [
  { unitPrice: 15000, qty: 2, discountPercent: 0 },   // 30,000
  { unitPrice: 25000, qty: 1, discountPercent: 10 },  // 22,500
  { unitPrice: 5000,  qty: 4, discountPercent: 20 },  // 16,000
];
const cartRes = calcPosCart(cartSample, 11);
console.log("Cart Result:", cartRes);
// Expected subtotal: 30000 + 22500 + 16000 = 68500
// Expected PPN: round(68500 * 0.11) = 7535
// Expected Total: 68500 + 7535 = 76035
assert.strictEqual(cartRes.subtotal, 68500);
assert.strictEqual(cartRes.ppn, 7535);
assert.strictEqual(cartRes.total, 76035);
console.log("Check 1 Passed: Cart subtotal, PPN 11%, and grand total.");

// 2. Prescription Markup (+25%)
function getProductPrice(product, mode = "non_resep") {
  if (mode === "resep") {
    return product.prescriptionPrice || Math.round(product.sellPrice * 1.25);
  }
  return product.sellPrice;
}
const p1 = { sellPrice: 20000, prescriptionPrice: 26000 };
const p2 = { sellPrice: 20000 }; // fallback to sellPrice * 1.25
assert.strictEqual(getProductPrice(p1, "non_resep"), 20000);
assert.strictEqual(getProductPrice(p1, "resep"), 26000);
assert.strictEqual(getProductPrice(p2, "resep"), 25000);
console.log("Check 2 Passed: Prescription markup toggle & fallback.");

// 3. Cash Rounding
function calcCashRounding(total, isCash, active, unit = 100, method = "half_up") {
  if (!isCash || !active) return total;
  if (method === "up") {
    return Math.ceil(total / unit) * unit;
  } else if (method === "down") {
    return Math.floor(total / unit) * unit;
  } else {
    return Math.round(total / unit) * unit;
  }
}

// Test case total = 76035
assert.strictEqual(calcCashRounding(76035, false, true, 100, "up"), 76035); // Non-cash untouched
assert.strictEqual(calcCashRounding(76035, true, false, 100, "up"), 76035); // Inactive rounding untouched
assert.strictEqual(calcCashRounding(76035, true, true, 100, "up"), 76100);
assert.strictEqual(calcCashRounding(76035, true, true, 100, "down"), 76000);
assert.strictEqual(calcCashRounding(76035, true, true, 100, "half_up"), 76000);
assert.strictEqual(calcCashRounding(76035, true, true, 500, "up"), 76500);
assert.strictEqual(calcCashRounding(76035, true, true, 500, "down"), 76000);
assert.strictEqual(calcCashRounding(76035, true, true, 500, "half_up"), 76000);
assert.strictEqual(calcCashRounding(76035, true, true, 1000, "up"), 77000);
assert.strictEqual(calcCashRounding(76035, true, true, 1000, "down"), 76000);
assert.strictEqual(calcCashRounding(76035, true, true, 1000, "half_up"), 76000);
console.log("Check 3 Passed: Cash rounding all modes (100, 500, 1000; up, down, half_up).");

// 4. Change Due Calculation
function calcChangeDue(cashTendered, effectiveTotal) {
  const isUnderpaid = cashTendered < effectiveTotal;
  const changeDue = Math.max(0, cashTendered - effectiveTotal);
  const underpaidAmount = Math.max(0, effectiveTotal - cashTendered);
  return { isUnderpaid, changeDue, underpaidAmount };
}
assert.deepStrictEqual(calcChangeDue(100000, 76000), { isUnderpaid: false, changeDue: 24000, underpaidAmount: 0 });
assert.deepStrictEqual(calcChangeDue(76000, 76000), { isUnderpaid: false, changeDue: 0, underpaidAmount: 0 });
assert.deepStrictEqual(calcChangeDue(50000, 76000), { isUnderpaid: true, changeDue: 0, underpaidAmount: 26000 });
console.log("Check 4 Passed: Change due & underpayment detection.");

// 5. Shift Closing Reconciliation
function calcShiftReconciliation(openingBalance, cashSales, nonCashSales, countedCash, maxDiff = 10000, action = "warning_only") {
  const totalSales = cashSales + nonCashSales;
  const expectedCash = openingBalance + cashSales;
  const difference = countedCash - expectedCash;
  const absDiff = Math.abs(difference);
  const isDiffExceeded = absDiff > maxDiff;
  const isBlocked = isDiffExceeded && action === "block_close";
  const canSubmit = !isBlocked;
  return { expectedCash, totalSales, difference, absDiff, isDiffExceeded, isBlocked, canSubmit };
}
// Exact match
const r1 = calcShiftReconciliation(200000, 1500000, 500000, 1700000);
assert.strictEqual(r1.expectedCash, 1700000);
assert.strictEqual(r1.difference, 0);
assert.strictEqual(r1.canSubmit, true);

// Within tolerance
const r2 = calcShiftReconciliation(200000, 1500000, 500000, 1695000, 10000, "block_close");
assert.strictEqual(r2.difference, -5000);
assert.strictEqual(r2.isDiffExceeded, false);
assert.strictEqual(r2.canSubmit, true);

// Exceeded tolerance with block_close
const r3 = calcShiftReconciliation(200000, 1500000, 500000, 1650000, 10000, "block_close");
assert.strictEqual(r3.difference, -50000);
assert.strictEqual(r3.isDiffExceeded, true);
assert.strictEqual(r3.isBlocked, true);
assert.strictEqual(r3.canSubmit, false);

// Exceeded tolerance with warning_only
const r4 = calcShiftReconciliation(200000, 1500000, 500000, 1650000, 10000, "warning_only");
assert.strictEqual(r4.difference, -50000);
assert.strictEqual(r4.isDiffExceeded, true);
assert.strictEqual(r4.isBlocked, false);
assert.strictEqual(r4.canSubmit, true);
console.log("Check 5 Passed: Cash drawer reconciliation and tolerance enforcement.");

// 6. Two-Way Pricing & Margin Calculation
function calcTwoWayPricing(buyPrice, taxRate, marginPercent) {
  const buyPriceWithPpn = Math.round(buyPrice * (1 + taxRate / 100));
  const sellPrice = Math.round(buyPriceWithPpn * (1 + marginPercent / 100));
  return { buyPriceWithPpn, sellPrice };
}
function calcMarginFromSellPrice(buyPriceWithPpn, sellPrice) {
  if (buyPriceWithPpn <= 0) return 0;
  return Math.round(((sellPrice - buyPriceWithPpn) / buyPriceWithPpn) * 100);
}

const prc1 = calcTwoWayPricing(10000, 11, 30);
assert.strictEqual(prc1.buyPriceWithPpn, 11100);
assert.strictEqual(prc1.sellPrice, 14430);
const m1 = calcMarginFromSellPrice(11100, 14430);
assert.strictEqual(m1, 30);

// User overrides sellPrice to 15000
const m2 = calcMarginFromSellPrice(11100, 15000);
// ((15000 - 11100) / 11100) * 100 = 35.135% -> round 35%
assert.strictEqual(m2, 35);
console.log("Check 6 Passed: Two-way reactive pricing and margin formulas.");

// 7. FEFO Expiry Classification
function getFefoStatus(expiryDateStr, baseDateStr = "2026-10-14") {
  const today = new Date(baseDateStr);
  today.setHours(0, 0, 0, 0);
  const edDate = new Date(expiryDateStr);
  edDate.setHours(0, 0, 0, 0);
  const diffDays = Math.ceil((edDate.getTime() - today.getTime()) / (1000 * 3600 * 24));
  let status = "safe";
  if (diffDays < 0) status = "expired";
  else if (diffDays <= 30) status = "critical";
  else if (diffDays <= 90) status = "warning";
  return { diffDays, status };
}

assert.deepStrictEqual(getFefoStatus("2026-09-15"), { diffDays: -29, status: "expired" });
assert.deepStrictEqual(getFefoStatus("2026-10-25"), { diffDays: 11, status: "critical" });
assert.deepStrictEqual(getFefoStatus("2026-11-20"), { diffDays: 37, status: "warning" });
assert.deepStrictEqual(getFefoStatus("2027-04-15"), { diffDays: 183, status: "safe" });
console.log("Check 7 Passed: FEFO expiry status and days remaining calculations.");

console.log("ALL 7 CORE MATHEMATICAL FORMULAS VERIFIED 100% ACCURATE!");
