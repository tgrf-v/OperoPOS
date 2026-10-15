const fs = require('fs');
const path = require('path');

function findSourceFiles(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      results = results.concat(findSourceFiles(fullPath));
    } else if (file.endsWith('.tsx') || file.endsWith('.ts')) {
      results.push(fullPath);
    }
  }
  return results;
}

const srcDir = 'd:/laragon/www/PosApotek/src';
const files = findSourceFiles(srcDir);

// 1. Gradients
const gradientRegex = /bg-gradient|from-|to-|via-|linear-gradient/i;
const gradientHits = [];

// 2. Native <select> or <input type="date">
const nativeSelectRegex = /<select[\s>]/i;
const nativeDateRegex = /type=["']date["']/i;
const nativeSelectHits = [];
const nativeDateHits = [];

// 3. Floating bulk dock
const bulkDockRegex = /fixed\s+bottom-6|fixed\s+bottom-\d+/i;
const bulkDockHits = [];

for (const f of files) {
  const content = fs.readFileSync(f, 'utf8');
  const rel = path.relative(srcDir, f);
  const lines = content.split('\n');

  lines.forEach((l, idx) => {
    // Exclude comments or node_modules
    if (gradientRegex.test(l) && !l.includes('//') && !l.includes('*')) {
      gradientHits.push({ file: rel, line: idx + 1, content: l.trim() });
    }
    if (nativeSelectRegex.test(l) && !l.includes('//') && !l.includes('*')) {
      nativeSelectHits.push({ file: rel, line: idx + 1, content: l.trim() });
    }
    if (nativeDateRegex.test(l) && !l.includes('//') && !l.includes('*')) {
      nativeDateHits.push({ file: rel, line: idx + 1, content: l.trim() });
    }
    if (bulkDockRegex.test(l)) {
      bulkDockHits.push({ file: rel, line: idx + 1, content: l.trim() });
    }
  });
}

console.log('--- AGENTS.MD DESIGN AUDIT RESULTS ---');
console.log('1. Gradient hits count:', gradientHits.length);
gradientHits.forEach(h => console.log(`   ${h.file}:${h.line} -> ${h.content}`));

console.log('\n2. Native <select> hits count:', nativeSelectHits.length);
nativeSelectHits.forEach(h => console.log(`   ${h.file}:${h.line} -> ${h.content}`));

console.log('\n3. Native <input type="date"> hits count:', nativeDateHits.length);
nativeDateHits.forEach(h => console.log(`   ${h.file}:${h.line} -> ${h.content}`));

console.log('\n4. Floating bulk dock implementations count:', bulkDockHits.length);
bulkDockHits.forEach(h => console.log(`   ${h.file}:${h.line} -> ${h.content}`));

// Verify reported bugs in MASTER_AUDIT_REPORT.md
console.log('\n--- VERIFYING REPORTED BUGS IN MASTER REPORT ---');

// Bug 1: EmployeeFormPage.tsx lines 508-513 (PIN input missing)
const empFormPath = 'd:/laragon/www/PosApotek/src/components/modules/employees/EmployeeFormPage.tsx';
if (fs.existsSync(empFormPath)) {
  const empLines = fs.readFileSync(empFormPath, 'utf8').split('\n');
  console.log('Bug 1 (PIN Kasir):');
  console.log(empLines.slice(505, 516).map((l, i) => `  ${506 + i}: ${l}`).join('\n'));
}

// Bug 2: ReportsModule.tsx lines 351-420 (overdue16to30 column missing in table definition)
const repPath = 'd:/laragon/www/PosApotek/src/components/modules/reports/ReportsModule.tsx';
if (fs.existsSync(repPath)) {
  const repContent = fs.readFileSync(repPath, 'utf8');
  console.log('\nBug 2 (Reports overdue16to30):');
  console.log('  Calculates overdue16to30 in code:', repContent.includes('overdue16to30'));
  console.log('  Includes overdue16to30 in columns table definition:', repContent.includes("accessorKey: 'overdue16to30'") || repContent.includes('header: "Lewat 16-30 Hari"'));
}

// Bug 6: PurchasingModule.tsx (3-dots action missing in PO table)
const poPath = 'd:/laragon/www/PosApotek/src/components/modules/purchasing/PurchasingModule.tsx';
if (fs.existsSync(poPath)) {
  const poContent = fs.readFileSync(poPath, 'utf8');
  console.log('\nBug 6 (PO table 3-dots):');
  console.log('  PO columns include MoreVertical / DropdownMenu in table columns:', poContent.includes('MoreVertical') && poContent.includes('poColumns'));
}

// Bug 7: InvoicingModule.tsx (Open button "Bayar" in table cell)
const invPath = 'd:/laragon/www/PosApotek/src/components/modules/invoicing/InvoicingModule.tsx';
if (fs.existsSync(invPath)) {
  const invLines = fs.readFileSync(invPath, 'utf8').split('\n');
  console.log('\nBug 7 (Invoicing open button Bayar):');
  console.log(invLines.slice(548, 575).map((l, i) => `  ${549 + i}: ${l}`).join('\n'));
}

// Bug 8: Settings save button icon
const setPath = 'd:/laragon/www/PosApotek/src/components/modules/settings/SettingsModule.tsx';
if (fs.existsSync(setPath)) {
  const setLines = fs.readFileSync(setPath, 'utf8').split('\n');
  console.log('\nBug 8 (Settings save button icon):');
  console.log(setLines.slice(190, 202).map((l, i) => `  ${191 + i}: ${l}`).join('\n'));
}

fs.writeFileSync('d:/laragon/www/PosApotek/.agents/teamwork/auditor_final/design_rules_audit.json', JSON.stringify({
  gradientHits,
  nativeSelectHits,
  nativeDateHits,
  bulkDockHitsCount: bulkDockHits.length
}, null, 2));
