const fs = require('fs');
const path = require('path');

const srcDir = 'd:/laragon/www/PosApotek/src';

// Regex for emoji characters
const emojiRegex = /[\u{1F300}-\u{1F9FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]|[\u{1F1E0}-\u{1F1FF}]|[\u{1F600}-\u{1F64F}]|[\u{1F680}-\u{1F6FF}]/u;

function scanDir(dir, findings) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      scanDir(full, findings);
    } else if (entry.isFile() && /\.(tsx|ts|jsx|js|html|css)$/.test(entry.name)) {
      const content = fs.readFileSync(full, 'utf8');
      const lines = content.split('\n');
      lines.forEach((line, index) => {
        if (emojiRegex.test(line)) {
          findings.push({
            file: full,
            line: index + 1,
            content: line.trim()
          });
        }
      });
    }
  }
}

const findings = [];
scanDir(srcDir, findings);

console.log('--- EMOJI AUDIT IN src/ ---');
console.log('Total emoji occurrences found:', findings.length);
if (findings.length > 0) {
  console.log('Violations:');
  findings.slice(0, 10).forEach(f => console.log(`  ${f.file}:${f.line} -> ${f.content}`));
  process.exit(1);
} else {
  console.log('RESULT: PASS (0 Emojis found in entire src/ directory)');
}
