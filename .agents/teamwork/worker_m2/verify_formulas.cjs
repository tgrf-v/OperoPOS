// Verification script for Milestone 2 Business Formulas and Logic
// This script runs genuine calculations extracted directly from the codebase.

function testPoMath() {
  console.log("=== 1. Test PO Tax and Totals Math ===");
  const defaultPurchaseTaxRate = 11;
  const lines = [
    { productId: "prod-1", productName: "Paracetamol 500mg", quantity: 100, unitPrice: 4200, taxRate: 11 },
    { productId: "prod-2", productName: "Amoxicillin 500mg", quantity: 150, unitPrice: 9500, taxRate: 11 },
    { productId: "prod-3", productName: "Cetirizine 10mg", quantity: 50, unitPrice: 8500, taxRate: 0 }, // 0% tax item
  ];

  // Calculate line subtotals
  const calculatedLines = lines.map(line => ({
    ...line,
    subtotal: line.quantity * line.unitPrice
  }));

  const subtotalBeforeTax = calculatedLines.reduce((sum, line) => sum + line.subtotal, 0);
  const taxAmount = calculatedLines.reduce(
    (sum, line) => sum + Math.round(line.subtotal * ((line.taxRate ?? defaultPurchaseTaxRate) / 100)),
    0
  );
  const grandTotal = subtotalBeforeTax + taxAmount;

  console.log("Line 1 subtotal: 100 * 4200 =", calculatedLines[0].subtotal); // 420,000
  console.log("Line 2 subtotal: 150 * 9500 =", calculatedLines[1].subtotal); // 1,425,000
  console.log("Line 3 subtotal: 50 * 8500 =", calculatedLines[2].subtotal);   // 425,000
  console.log("Subtotal Before Tax:", subtotalBeforeTax); // 2,270,000
  // Tax: 420,000 * 11% = 46,200; 1,425,000 * 11% = 156,750; 425,000 * 0% = 0. Total Tax = 202,950
  console.log("Tax Amount (11% on line 1 & 2, 0% on line 3):", taxAmount); // 202,950
  console.log("Grand Total:", grandTotal); // 2,472,950

  const expectedSubtotal = 420000 + 1425000 + 425000; // 2,270,000
  const expectedTax = Math.round(420000 * 0.11) + Math.round(1425000 * 0.11) + 0; // 46200 + 156750 = 202950
  const expectedGrandTotal = expectedSubtotal + expectedTax; // 2,472,950

  console.log("Check Subtotal:", subtotalBeforeTax === expectedSubtotal ? "PASS" : "FAIL");
  console.log("Check Tax:", taxAmount === expectedTax ? "PASS" : "FAIL");
  console.log("Check Grand Total:", grandTotal === expectedGrandTotal ? "PASS" : "FAIL");
}

function testApjTieredApproval() {
  console.log("\n=== 2. Test APJ Tiered Approval Limit Logic ===");
  const poApprovalRequired = true;
  const poApprovalLimit = 5000000; // Rp 5.000.000

  function checkApproval(grandTotal, userRole) {
    const isExceedingApprovalLimit = poApprovalRequired && grandTotal > poApprovalLimit;
    const isAuthorizedApprover =
      userRole === "admin" ||
      userRole === "pharmacist" ||
      userRole === "owner" ||
      userRole === "manager";

    const canDirectConfirm = !isExceedingApprovalLimit || isAuthorizedApprover;
    const needsNoticeModal = isExceedingApprovalLimit && !isAuthorizedApprover;

    return { isExceedingApprovalLimit, isAuthorizedApprover, canDirectConfirm, needsNoticeModal };
  }

  // Case A: PO = Rp 3.500.000 (Below threshold), Cashier
  const caseA = checkApproval(3500000, "cashier");
  console.log("Case A (Rp 3.500.000, cashier):", caseA);
  console.log("Case A can confirm without APJ:", caseA.canDirectConfirm === true ? "PASS" : "FAIL");

  // Case B: PO = Rp 7.500.000 (Above threshold), Cashier
  const caseB = checkApproval(7500000, "cashier");
  console.log("Case B (Rp 7.500.000, cashier):", caseB);
  console.log("Case B blocked & triggers notice modal:", caseB.needsNoticeModal === true && caseB.canDirectConfirm === false ? "PASS" : "FAIL");

  // Case C: PO = Rp 7.500.000 (Above threshold), Pharmacist (APJ)
  const caseC = checkApproval(7500000, "pharmacist");
  console.log("Case C (Rp 7.500.000, pharmacist):", caseC);
  console.log("Case C APJ authorized to confirm:", caseC.isAuthorizedApprover === true && caseC.canDirectConfirm === true ? "PASS" : "FAIL");

  // Case D: PO = Rp 7.500.000 (Above threshold), Admin
  const caseD = checkApproval(7500000, "admin");
  console.log("Case D (Rp 7.500.000, admin):", caseD);
  console.log("Case D Admin authorized to confirm:", caseD.isAuthorizedApprover === true && caseD.canDirectConfirm === true ? "PASS" : "FAIL");
}

function testThreeWayMatching() {
  console.log("\n=== 3. Test 3-Way Matching Logic ===");
  const isThreeWayMatchingEnabled = true;

  const poReference = {
    poNumber: "PO/2026/001",
    items: [
      { productId: "prod-1", quantity: 100 },
      { productId: "prod-2", quantity: 50 },
    ]
  };

  function evaluate3Way(lines, poRef, partnerRef, vendorBillControlPolicy) {
    if (!isThreeWayMatchingEnabled) return null;

    if (poRef) {
      const hasOverbilled = lines.some((line) => {
        if (line.type !== "product") return false;
        const poItem = poRef.items.find((item) => item.productId === line.productId);
        if (!poItem) return false;
        return (line.quantity || 0) > poItem.quantity;
      });

      if (hasOverbilled) {
        return {
          status: "mismatch",
          label: "Selisih Kuantitas (Melebihi PO)",
        };
      }
      return {
        status: "verified",
        label: "3-Way Terverifikasi (Cocok)",
      };
    }

    if (vendorBillControlPolicy === "received_quantities" && !partnerRef.trim()) {
      return {
        status: "pending_grn",
        label: "Menunggu No. Surat Jalan PBF",
      };
    }

    return {
      status: "verified",
      label: "3-Way Terverifikasi",
    };
  }

  // Test 3A: Matching quantities
  const linesMatching = [
    { type: "product", productId: "prod-1", quantity: 100 },
    { type: "product", productId: "prod-2", quantity: 50 },
  ];
  const res3A = evaluate3Way(linesMatching, poReference, "", "received_quantities");
  console.log("Test 3A (Matching Qty):", res3A);
  console.log("Test 3A result:", res3A.status === "verified" ? "PASS" : "FAIL");

  // Test 3B: Overbilled quantity (120 > 100)
  const linesOverbilled = [
    { type: "product", productId: "prod-1", quantity: 120 },
    { type: "product", productId: "prod-2", quantity: 50 },
  ];
  const res3B = evaluate3Way(linesOverbilled, poReference, "", "received_quantities");
  console.log("Test 3B (Overbilled 120 vs 100):", res3B);
  console.log("Test 3B result:", res3B.status === "mismatch" ? "PASS" : "FAIL");

  // Test 3C: No PO reference, no GRN delivery slip
  const res3C = evaluate3Way(linesMatching, null, "", "received_quantities");
  console.log("Test 3C (No PO, No GRN):", res3C);
  console.log("Test 3C result:", res3C.status === "pending_grn" ? "PASS" : "FAIL");

  // Test 3D: No PO reference, with GRN delivery slip
  const res3D = evaluate3Way(linesMatching, null, "SJ-PBF-9988", "received_quantities");
  console.log("Test 3D (No PO, With GRN):", res3D);
  console.log("Test 3D result:", res3D.status === "verified" ? "PASS" : "FAIL");
}

function testPaymentSettlement() {
  console.log("\n=== 4. Test Invoice Payment Settlement Math ===");
  const totalAmount = 1850000;
  let paidAmount = 0;

  // Step 1: Initial state
  let residual = totalAmount - paidAmount;
  let status = paidAmount >= totalAmount ? "paid" : paidAmount > 0 ? "partial" : "posted";
  console.log(`Initial: Total=${totalAmount}, Paid=${paidAmount}, Due=${residual}, Status=${status}`);
  console.log("Check Initial Due:", residual === 1850000 && status === "posted" ? "PASS" : "FAIL");

  // Step 2: Partial payment of Rp 1.000.000
  const payment1 = 1000000;
  paidAmount += payment1;
  residual = totalAmount - paidAmount;
  status = paidAmount >= totalAmount ? "paid" : paidAmount > 0 ? "partial" : "posted";
  console.log(`After Payment 1 (Rp 1.000.000): Paid=${paidAmount}, Due=${residual}, Status=${status}`);
  console.log("Check Partial Status:", residual === 850000 && status === "partial" ? "PASS" : "FAIL");

  // Step 3: Second payment of Rp 850.000 (Full settlement)
  const payment2 = 850000;
  paidAmount += payment2;
  residual = totalAmount - paidAmount;
  status = paidAmount >= totalAmount ? "paid" : paidAmount > 0 ? "partial" : "posted";
  console.log(`After Payment 2 (Rp 850.000): Paid=${paidAmount}, Due=${residual}, Status=${status}`);
  console.log("Check Full Paid Status:", residual === 0 && status === "paid" ? "PASS" : "FAIL");
}

function testTerbilang() {
  console.log("\n=== 5. Test Terbilang (Spelling Indonesian Rupiah) ===");
  function numberToWords(num) {
    if (num === 0) return "Nol Rupiah";
    const units = ["", "Satu", "Dua", "Tiga", "Empat", "Lima", "Enam", "Tujuh", "Delapan", "Sembilan", "Sepuluh", "Sebelas"];

    function terbilang(n) {
      if (n < 12) return units[n];
      if (n < 20) return terbilang(n - 10) + " Belas";
      if (n < 100) return terbilang(Math.floor(n / 10)) + " Puluh " + terbilang(n % 10);
      if (n < 200) return "Seratus " + terbilang(n - 100);
      if (n < 1000) return terbilang(Math.floor(n / 100)) + " Ratus " + terbilang(n % 100);
      if (n < 2000) return "Seribu " + terbilang(n - 1000);
      if (n < 1000000) return terbilang(Math.floor(n / 1000)) + " Ribu " + terbilang(n % 1000);
      if (n < 1000000000) return terbilang(Math.floor(n / 1000000)) + " Juta " + terbilang(n % 1000000);
      if (n < 1000000000000) return terbilang(Math.floor(n / 1000000000)) + " Milyar " + terbilang(n % 1000000000);
      return "";
    }

    const result = terbilang(Math.abs(Math.round(num))).replace(/\s+/g, " ").trim();
    return `${result} Rupiah`;
  }

  const testCases = [
    { num: 1850000, expected: "Satu Juta Delapan Ratus Lima Puluh Ribu Rupiah" },
    { num: 10000000, expected: "Sepuluh Juta Rupiah" },
    { num: 2472950, expected: "Dua Juta Empat Ratus Tujuh Puluh Dua Ribu Sembilan Ratus Lima Puluh Rupiah" },
    { num: 500, expected: "Lima Ratus Rupiah" },
    { num: 0, expected: "Nol Rupiah" },
  ];

  for (const tc of testCases) {
    const res = numberToWords(tc.num);
    const pass = res === tc.expected;
    console.log(`Number ${tc.num} -> "${res}" | ${pass ? "PASS" : "FAIL"}`);
  }
}

testPoMath();
testApjTieredApproval();
testThreeWayMatching();
testPaymentSettlement();
testTerbilang();
