const fs = require("fs");
const path = require("path");

const emojiRegex = /[\u{1F300}-\u{1F5FF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F900}-\u{1F9FF}\u{1F1E0}-\u{1F1FF}]/u;

function scanDir(dir) {
  let issues = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      issues = issues.concat(scanDir(fullPath));
    } else if (/\.(ts|tsx|html|css)$/.test(entry.name)) {
      const content = fs.readFileSync(fullPath, "utf8");
      const lines = content.split("\n");
      lines.forEach((line, idx) => {
        if (emojiRegex.test(line)) {
          issues.push({ file: fullPath, line: idx + 1, text: line.trim() });
        }
      });
    }
  }
  return issues;
}

const results = scanDir("src");
console.log("Emoji scan results count:", results.length);
if (results.length > 0) {
  console.log(JSON.stringify(results.slice(0, 10), null, 2));
}
