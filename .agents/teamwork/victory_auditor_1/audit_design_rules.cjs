const fs = require('fs');
const path = require('path');

const srcDir = 'd:/laragon/www/PosApotek/src';

// Real gradient classes in Tailwind: bg-gradient-to-... or bg-[linear-gradient...] or style={{ backgroundImage: '...gradient' }}
const gradientRegex = /bg-gradient-|gradient-to-|linear-gradient|radial-gradient|conic-gradient/;
// Native lowercase html tags
const nativeSelectRegex = /<select[\s>]/; // lowercase only
const nativeDateRegex = /<input[^>]+type=["']date["']/;

const gradientFindings = [];
const nativeSelectFindings = [];
const nativeDateFindings = [];

function scan(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      scan(full);
    } else if (entry.isFile() && /\.(tsx|jsx|html|css)$/.test(entry.name)) {
      const content = fs.readFileSync(full, 'utf8');
      const lines = content.split('\n');
      lines.forEach((line, idx) => {
        if (gradientRegex.test(line)) {
          gradientFindings.push({ file: full, line: idx + 1, text: line.trim() });
        }
        if (nativeSelectRegex.test(line)) {
          nativeSelectFindings.push({ file: full, line: idx + 1, text: line.trim() });
        }
        if (nativeDateRegex.test(line)) {
          nativeDateFindings.push({ file: full, line: idx + 1, text: line.trim() });
        }
      });
    }
  }
}

scan(srcDir);

console.log('--- STRICT AUDIT OF AGENTS.md RULES ---');
console.log('1. Gradients count:', gradientFindings.length);
gradientFindings.forEach(f => console.log(`   ${path.relative(srcDir, f.file)}:${f.line} -> ${f.text}`));

console.log('2. Native <select> (lowercase html element) count:', nativeSelectFindings.length);
nativeSelectFindings.forEach(f => console.log(`   ${path.relative(srcDir, f.file)}:${f.line} -> ${f.text}`));

console.log('3. Native <input type="date"> count:', nativeDateFindings.length);
nativeDateFindings.forEach(f => console.log(`   ${path.relative(srcDir, f.file)}:${f.line} -> ${f.text}`));

if (gradientFindings.length === 0 && nativeSelectFindings.length === 0 && nativeDateFindings.length === 0) {
  console.log('\nRESULT: 100% PASS - No gradients, no native <select>, no native datepicker!');
} else {
  console.log('\nRESULT: VIOLATIONS FOUND');
}
