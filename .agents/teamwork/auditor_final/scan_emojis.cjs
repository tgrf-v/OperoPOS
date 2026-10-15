const fs = require('fs');
const path = require('path');

// Comprehensive emoji regex matching:
// - Emoji_Presentation
// - Emoticons, Dingbats, Miscellaneous Symbols, Transport, Supplemental, etc.
// - Unicode ranges: \u{1F300}-\u{1F5FF}, \u{1F600}-\u{1F64F}, \u{1F680}-\u{1F6FF}, \u{1F700}-\u{1F77F},
//   \u{1F780}-\u{1F7FF}, \u{1F800}-\u{1F8FF}, \u{1F900}-\u{1F9FF}, \u{1FA00}-\u{1FA6F}, \u{1FA70}-\u{1FAFF},
//   \u{2600}-\u{26FF}, \u{2700}-\u{27BF}, \u{2300}-\u{23FF}, \u{2B50}, \u{2B55}, \u{2934}, \u{2935}, etc.
// Also standard \p{Extended_Pictographic} in modern JS engines.

const emojiRegex = /\p{Extended_Pictographic}/u;

function findMarkdownFiles(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      results = results.concat(findMarkdownFiles(fullPath));
    } else if (file.endsWith('.md')) {
      results.push(fullPath);
    }
  }
  return results;
}

const teamworkDir = 'd:/laragon/www/PosApotek/.agents/teamwork';
const mdFiles = findMarkdownFiles(teamworkDir);

console.log(`Scanning ${mdFiles.length} markdown files for emojis...`);

const findings = [];

for (const filePath of mdFiles) {
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split('\n');

  lines.forEach((line, lineNum) => {
    // Check if line matches emoji regex
    const matches = line.match(/\p{Extended_Pictographic}/gu);
    if (matches) {
      // Filter out safe symbols that are technically pictographic in Unicode 13+ but aren't emojis (like copyright, trademark, #, * if any)
      // Actually let's report all matches
      findings.push({
        file: path.relative(teamworkDir, filePath),
        line: lineNum + 1,
        emojis: matches,
        lineContent: line.trim()
      });
    }
  });
}

console.log(`\nScan Complete. Total Emoji Hits Found: ${findings.length}`);
findings.forEach(f => {
  console.log(`[EMOJI HIT] ${f.file}:${f.line} -> ${JSON.stringify(f.emojis)} in "${f.lineContent}"`);
});

fs.writeFileSync('d:/laragon/www/PosApotek/.agents/teamwork/auditor_final/emoji_scan_results.json', JSON.stringify(findings, null, 2));
