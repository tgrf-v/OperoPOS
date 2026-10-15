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
    } else if (file.endsWith('.ts') || file.endsWith('.tsx') || file.endsWith('.css') || file.endsWith('.html')) {
      results.push(fullPath);
    }
  }
  return results;
}

const srcDir = 'd:/laragon/www/PosApotek/src';
const srcFiles = findSourceFiles(srcDir);
console.log(`Scanning ${srcFiles.length} source files in src/ for emojis...`);

const findings = [];
for (const filePath of srcFiles) {
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split('\n');
  lines.forEach((line, lineNum) => {
    const matches = line.match(/\p{Extended_Pictographic}/gu);
    if (matches) {
      findings.push({
        file: path.relative(srcDir, filePath),
        line: lineNum + 1,
        emojis: matches,
        lineContent: line.trim()
      });
    }
  });
}

console.log(`Scan Complete for src/. Total Emoji Hits Found: ${findings.length}`);
findings.forEach(f => {
  console.log(`[EMOJI IN SRC] ${f.file}:${f.line} -> ${JSON.stringify(f.emojis)}`);
});
