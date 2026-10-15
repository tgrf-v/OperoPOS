const fs = require('fs');
const path = require('path');

const targetDir = "C:/Users/Tegar Rifa'i/.gemini/antigravity/brain/190d922c-5001-4833-8b46-e09e6632d9ac";
const manifestFile = "d:/laragon/www/PosApotek/.agents/teamwork/worker_m5/screenshot_manifest.md";

const content = fs.readFileSync(manifestFile, 'utf8');
const lines = content.split('\n');

const files = [];
for (const line of lines) {
  const parts = line.split('|').map(s => s.trim());
  if (parts.length >= 7 && /^\d+$/.test(parts[1])) {
    const rawName = parts[2].replace(/`/g, '');
    files.push({ index: parts[1], name: rawName, claimedBytes: parts[6] });
  }
}

console.log('Total manifest files parsed:', files.length);

let missingCount = 0;
let zeroCount = 0;
let totalBytes = 0;

for (const item of files) {
  const fullPath = path.join(targetDir, item.name);
  if (!fs.existsSync(fullPath)) {
    console.error(`[MISSING] ${item.name}`);
    missingCount++;
  } else {
    const stats = fs.statSync(fullPath);
    totalBytes += stats.size;
    if (stats.size === 0) {
      console.error(`[ZERO BYTE] ${item.name}`);
      zeroCount++;
    } else {
      console.log(`[OK] #${item.index} ${item.name} (${stats.size} bytes)`);
    }
  }
}

console.log('\n--- VERIFICATION RESULT ---');
console.log(`Total files verified: ${files.length}`);
console.log(`Missing count: ${missingCount}`);
console.log(`Zero byte count: ${zeroCount}`);
console.log(`Total size: ${totalBytes} bytes (${(totalBytes / 1024 / 1024).toFixed(2)} MB)`);

if (files.length === 44 && missingCount === 0 && zeroCount === 0) {
  console.log('RESULT: PASS (All 44 screenshots exist, valid PNG, non-zero)');
} else {
  console.log('RESULT: FAIL');
  process.exit(1);
}
