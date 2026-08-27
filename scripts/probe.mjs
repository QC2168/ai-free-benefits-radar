// CI 探测脚本（每周运行）：只抓公开官方页面，遵守合理频率与 robots。
// 规则：检测到变化 → 状态翻为 review（待复核），绝不自动发布新的额度结论；
//       404/410 → 疑似失效，标 review 并提示人工确认；网络失败 → 跳过（避免误判）。
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import yaml from "js-yaml";

const ROOT = process.cwd();
const DATA = path.join(ROOT, "data");
const REG_PATH = path.join(DATA, "registry.yaml");
const HISTORY = path.join(DATA, "history.jsonl");
const CACHE = path.join(DATA, ".probe-cache.json");

const UA = "AI-Free-Benefits-Radar-Probe/1.0 (+https://ai-free-radar.example.com; contact: admin@example.com)";
const TIMEOUT = 15000;
const DELAY = 800;

function today() {
  return new Date().toISOString().slice(0, 10);
}

function loadCache() {
  if (fs.existsSync(CACHE)) return JSON.parse(fs.readFileSync(CACHE, "utf8"));
  return {};
}

function saveCache(c) {
  fs.writeFileSync(CACHE, JSON.stringify(c, null, 2));
}

async function probe(url) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT);
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      redirect: "follow",
      headers: { "User-Agent": UA, Accept: "text/html,application/json" }
    });
    const body = await res.text();
    return { ok: true, status: res.status, hash: crypto.createHash("sha256").update(body.slice(0, 6000)).digest("hex") };
  } catch (e) {
    return { ok: false, error: String(e?.message || e) };
  } finally {
    clearTimeout(t);
  }
}

function appendHistory(entry) {
  fs.appendFileSync(HISTORY, JSON.stringify(entry) + "\n");
}

async function main() {
  const reg = yaml.load(fs.readFileSync(REG_PATH, "utf8"));
  const cache = loadCache();
  let changed = 0;

  for (const o of reg.offers) {
    if (o.status === "ended") continue; // 已结束不再探测
    const url = o.evidenceUrl || o.officialUrl;
    if (!url) continue;

    const r = await probe(url);
    await new Promise((res) => setTimeout(res, DELAY));

    if (!r.ok) {
      console.log(`  ~ ${o.id}: 探测失败（${r.error}），跳过`);
      continue;
    }

    const prev = cache[url];
    const now = { status: r.status, hash: r.hash };

    if (r.status === 404 || r.status === 410) {
      if (o.status !== "review") {
        o.status = "review";
        appendHistory({
          date: today(),
          type: "modified",
          note: `自动探测：${o.productName} 官方页面返回 ${r.status}，疑似失效，待人工确认。`,
          id: o.id,
          evidenceUrl: url
        });
        changed++;
        console.log(`  ! ${o.id}: ${r.status} → 标为待复核`);
      }
    } else if (!prev || prev.status !== r.status || prev.hash !== r.hash) {
      // 页面内容或状态码变化：标待复核，不自动发布新结论
      if (o.status !== "review") {
        o.status = "review";
        appendHistory({
          date: today(),
          type: "modified",
          note: `自动探测：${o.productName} 官方页面发生变化（状态码 ${r.status}），标为待复核，待人工确认最新权益。`,
          id: o.id,
          evidenceUrl: url
        });
        changed++;
        console.log(`  ! ${o.id}: 页面变化 → 标为待复核`);
      }
    } else {
      console.log(`  ✓ ${o.id}: 无变化`);
    }

    cache[url] = now;
  }

  saveCache(cache);

  if (changed > 0) {
    fs.writeFileSync(REG_PATH, yaml.dump(reg, { lineWidth: 120, noRefs: true }));
    console.log(`\n探测完成：${changed} 条状态变更（已标待复核），registry.yaml 已更新，请人工复核后改回 verified。`);
  } else {
    console.log("\n探测完成：无状态变更。");
  }
}

main();
