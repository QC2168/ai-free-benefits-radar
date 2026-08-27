// 预构建脚本：从注册表 + history.jsonl 生成 public/feed.xml（Atom）。
// 作为 package.json 的 prebuild 在 next build 之前运行，next 会将 public/ 复制到 out/。
import fs from "node:fs";
import path from "node:path";
import yaml from "js-yaml";

const ROOT = process.cwd();
const SITE_URL = "https://qc2168.github.io/ai-free-benefits-radar";

function readRegistry() {
  const raw = fs.readFileSync(path.join(ROOT, "data", "registry.yaml"), "utf8");
  return yaml.load(raw);
}

function readHistory() {
  const p = path.join(ROOT, "data", "history.jsonl");
  if (!fs.existsSync(p)) return [];
  return fs
    .readFileSync(p, "utf8")
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((l) => JSON.parse(l));
}

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildFeed() {
  const history = readHistory();
  const entries = history
    .map((e, i) => {
      const updated = `${e.date}T00:00:00Z`;
      return `    <entry>
      <title>${esc(`[${e.type}] ${e.note}`)}</title>
      <link href="${esc(e.evidenceUrl || SITE_URL + "/changelog")}" />
      <id>${esc(e.date + "-" + i)}</id>
      <updated>${updated}</updated>
      <summary>${esc(e.note)}</summary>
    </entry>`;
    })
    .join("\n");

  const now = new Date().toISOString();
  return `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>AI 免费权益雷达 · 更新日志</title>
  <link href="${SITE_URL}/changelog" rel="self" />
  <link href="${SITE_URL}/" />
  <id>${SITE_URL}/</id>
  <updated>${now}</updated>
  <subtitle>官方来源优先、人工审核发布的 AI 免费权益比较站更新流。</subtitle>
${entries}
</feed>
`;
}

function main() {
  readRegistry(); // 校验注册表可解析
  const xml = buildFeed();
  const outDir = path.join(ROOT, "public");
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "feed.xml"), xml, "utf8");
  console.log(`[build-extras] feed.xml 生成完成，共 ${readHistory().length} 条变更。`);
}

main();
