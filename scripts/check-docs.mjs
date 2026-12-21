import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

const docs = ["README.md", "AGENTS.md", ...readdirSync("dev-docs", { recursive: true })
  .filter(file => file.endsWith(".md")).map(file => join("dev-docs", file))];
let count = 0;
for (const file of docs) {
  const text = readFileSync(file, "utf8");
  for (const [, link] of text.matchAll(/\]\(([^)]+)\)/g)) {
    if (/^(?:[a-z]+:|\/)/i.test(link)) continue;
    const [path, anchor] = link.split("#");
    const target = path ? join(dirname(file), decodeURIComponent(path)) : file;
    let valid = existsSync(target);
    if (valid && anchor && target.endsWith(".md") && !/^L\d+/.test(anchor)) {
      const headings = readFileSync(target, "utf8").matchAll(/^#+\s+(.+)$/gm);
      valid = [...headings].some(([, heading]) =>
        heading.trim().toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, "").replaceAll(" ", "-") === decodeURIComponent(anchor));
    }
    if (!valid) {
      console.error(file + ": broken link " + link);
      process.exitCode = 1;
    }
    count++;
  }
}
console.log("Checked", count, "local documentation links.");
