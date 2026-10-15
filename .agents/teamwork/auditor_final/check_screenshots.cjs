const fs = require('fs');
const path = require('path');

const dir = 'C:/Users/Tegar Rifa\'i/.gemini/antigravity/brain/190d922c-5001-4833-8b46-e09e6632d9ac';

// Read screenshot_manifest.md
const manifestPath = 'd:/laragon/www/PosApotek/.agents/teamwork/worker_m5/screenshot_manifest.md';
const manifestContent = fs.readFileSync(manifestPath, 'utf8');

const manifestEntries = [];
const lines = manifestContent.split('\n');

for (const line of lines) {
  // Matches e.g. | 1 | `01_dashboard_tab_pos.png` | Dashboard | ...
  const match = line.match(/^\|\s*(\d+)\s*\|\s*`([^`]+)`\s*\|\s*([^|]+)\|\s*([^|]+)\|\s*([^|]+)\|\s*([^|]+)\|\s*([^|]+)\|/);
  if (match) {
    manifestEntries.push({
      num: match[1].trim(),
      filename: match[2].trim(),
      module: match[3].trim(),
      scenario: match[4].trim(),
      resolution: match[5].trim(),
      sizeClaimed: match[6].trim(),
      statusClaimed: match[7].trim(),
    });
  }
}

console.log(`Found ${manifestEntries.length} entries in worker_m5/screenshot_manifest.md`);

let missingCount = 0;
let invalidPngCount = 0;
let zeroByteCount = 0;
const results = [];

for (const entry of manifestEntries) {
  const fullPath = path.join(dir, entry.filename);
  const exists = fs.existsSync(fullPath);
  if (!exists) {
    missingCount++;
    results.push({ ...entry, exists: false, error: 'FILE_NOT_FOUND' });
    console.log(`[MISSING] #${entry.num} ${entry.filename}`);
    continue;
  }

  const stat = fs.statSync(fullPath);
  if (stat.size === 0) {
    zeroByteCount++;
    results.push({ ...entry, exists: true, size: 0, error: 'ZERO_BYTE' });
    console.log(`[ZERO BYTE] #${entry.num} ${entry.filename}`);
    continue;
  }

  // Check PNG magic bytes
  const fd = fs.openSync(fullPath, 'r');
  const buf = Buffer.alloc(24);
  fs.readSync(fd, buf, 0, 24, 0);
  fs.closeSync(fd);

  const isPng = buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4E && buf[3] === 0x47 &&
                buf[4] === 0x0D && buf[5] === 0x0A && buf[6] === 0x1A && buf[7] === 0x0A;
  if (!isPng) {
    invalidPngCount++;
    results.push({ ...entry, exists: true, size: stat.size, error: 'INVALID_PNG_MAGIC' });
    console.log(`[INVALID PNG] #${entry.num} ${entry.filename}`);
    continue;
  }

  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);

  results.push({
    ...entry,
    exists: true,
    size: stat.size,
    width,
    height,
    error: null
  });
  console.log(`[OK] #${entry.num.padStart(2)}: ${entry.filename.padEnd(38)} | ${stat.size} bytes | ${width}x${height}`);
}

console.log('\n--- MANIFEST AUDIT SUMMARY ---');
console.log(`Total entries: ${manifestEntries.length}`);
console.log(`Missing files: ${missingCount}`);
console.log(`Zero byte files: ${zeroByteCount}`);
console.log(`Invalid PNG magic bytes: ${invalidPngCount}`);
console.log(`Valid PNGs: ${results.filter(r => r.exists && !r.error).length}`);

// Now also check MASTER_AUDIT_REPORT.md Section 6 table
const masterReportPath = 'd:/laragon/www/PosApotek/.agents/teamwork/MASTER_AUDIT_REPORT.md';
const masterContent = fs.readFileSync(masterReportPath, 'utf8');
const masterEntries = [];
for (const line of masterContent.split('\n')) {
  const match = line.match(/^\|\s*(\d+)\s*\|\s*`([^`]+)`\s*\|\s*([^|]+)\|\s*([^|]+)\|\s*([^|]+)\|\s*([^|]+)\|/);
  if (match) {
    masterEntries.push({
      num: match[1].trim(),
      filename: match[2].trim(),
      module: match[3].trim(),
      scenario: match[4].trim(),
      sizeClaimed: match[5].trim(),
      statusClaimed: match[6].trim(),
    });
  }
}

console.log(`\nFound ${masterEntries.length} entries in MASTER_AUDIT_REPORT.md Section 6`);
let masterMissing = 0;
for (const entry of masterEntries) {
  const fullPath = path.join(dir, entry.filename);
  if (!fs.existsSync(fullPath)) {
    masterMissing++;
    console.log(`[MASTER REPORT MISSING] #${entry.num} ${entry.filename}`);
  }
}
console.log(`Master Report missing files: ${masterMissing}`);

fs.writeFileSync('d:/laragon/www/PosApotek/.agents/teamwork/auditor_final/screenshot_check_results.json', JSON.stringify({
  manifestEntriesCount: manifestEntries.length,
  masterEntriesCount: masterEntries.length,
  manifestValid: results.filter(r => r.exists && !r.error).length,
  manifestMissing: missingCount,
  masterMissing: masterMissing,
  details: results
}, null, 2));
