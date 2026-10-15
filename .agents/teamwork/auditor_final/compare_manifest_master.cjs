const fs = require('fs');
const path = require('path');
const dir = 'C:/Users/Tegar Rifa\'i/.gemini/antigravity/brain/190d922c-5001-4833-8b46-e09e6632d9ac';

const manifestPath = 'd:/laragon/www/PosApotek/.agents/teamwork/worker_m5/screenshot_manifest.md';
const manifestContent = fs.readFileSync(manifestPath, 'utf8');

const masterReportPath = 'd:/laragon/www/PosApotek/.agents/teamwork/MASTER_AUDIT_REPORT.md';
const masterContent = fs.readFileSync(masterReportPath, 'utf8');

const manLines = manifestContent.split('\n').filter(l => l.startsWith('|') && l.includes('.png'));

// Get section 6 lines
const sec6 = masterContent.split('## 6. Manifest 44 Bukti Tangkapan Layar')[1].split('## 7.')[0];
const masLines = sec6.split('\n').filter(l => l.startsWith('|') && l.includes('.png'));

console.log('Manifest rows count:', manLines.length);
console.log('Master rows count in Section 6:', masLines.length);

const mismatches = [];

for (let i = 0; i < 44; i++) {
  const manMatch = manLines[i] ? manLines[i].match(/`([^`]+)`/) : null;
  const masMatch = masLines[i] ? masLines[i].match(/`([^`]+)`/) : null;
  const manFile = manMatch ? manMatch[1] : 'NONE';
  const masFile = masMatch ? masMatch[1] : 'NONE';

  const manExists = fs.existsSync(path.join(dir, manFile));
  const masExists = fs.existsSync(path.join(dir, masFile));

  if (manFile !== masFile || !manExists || !masExists) {
    mismatches.push({
      index: i + 1,
      manifestFile: manFile,
      manifestExists: manExists,
      masterFile: masFile,
      masterExists: masExists,
    });
    console.log(`Index ${i+1}:`);
    console.log(`  Manifest (worker_m5): ${manFile} (exists: ${manExists})`);
    console.log(`  Master Report Sec 6 : ${masFile} (exists: ${masExists})`);
  }
}

console.log('\nTotal Mismatches between worker_m5 manifest and MASTER_AUDIT_REPORT Sec 6:', mismatches.length);
fs.writeFileSync('d:/laragon/www/PosApotek/.agents/teamwork/auditor_final/manifest_comparison.json', JSON.stringify(mismatches, null, 2));
