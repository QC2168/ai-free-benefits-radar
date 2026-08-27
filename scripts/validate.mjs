// 一致性校验（复刻参考仓库 freetier-check 思路）。
// 校验注册表与 history.jsonl 的跨文件矛盾，CI 中作为质量门禁。
import fs from "node:fs";
import path from "node:path";
import yaml from "js-yaml";

const ROOT = process.cwd();
const DATA = path.join(ROOT, "data");

const STATUSES = ["verified", "review", "ending", "ended"];
const OFFER_TYPES = ["long-term", "signup", "limited", "student", "oss-program"];
const CATEGORIES = ["llm-api", "coding-agent", "image", "audio", "vector", "cloud"];
const REGIONS = ["cn", "global", "specific"];
const COMMERCIAL = ["allowed", "restricted", "prohibited", "unknown"];
const PRIVACY = ["low", "medium", "high", "unknown"];
const CONFIDENCE = ["high", "medium", "low", "needs-login"];

let errors = 0;
let warnings = 0;
const err = (m) => { errors++; console.error("  ✗ " + m); };
const warn = (m) => { warnings++; console.warn("  ! " + m); };

function hostOf(url) {
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return ""; }
}

function main() {
  const reg = yaml.load(fs.readFileSync(path.join(DATA, "registry.yaml"), "utf8"));

  // 1. blocklist 域名集合
  const blocked = new Set((reg.blocklist || []).map((b) => hostOf(b.domain)));

  // 2. 校验每个 offer
  const ids = new Set();
  for (const o of reg.offers || []) {
    const where = `offer#${o.id || "?"}`;
    if (!o.id) err(`${where}: 缺少 id`);
    if (ids.has(o.id)) err(`重复 id: ${o.id}`);
    ids.add(o.id);
    if (!o.productName) err(`${where}: 缺少 productName`);
    if (!o.providerName) err(`${where}: 缺少 providerName`);
    if (!STATUSES.includes(o.status)) err(`${where}: 非法 status=${o.status}`);
    if (!OFFER_TYPES.includes(o.offerType)) err(`${where}: 非法 offerType=${o.offerType}`);
    if (!CATEGORIES.includes(o.category)) err(`${where}: 非法 category=${o.category}`);
    if (!REGIONS.includes(o.region)) err(`${where}: 非法 region=${o.region}`);
    if (typeof o.requiresCard !== "boolean") err(`${where}: requiresCard 必须为布尔`);
    if (!o.lastCheckedAt) err(`${where}: 缺少 lastCheckedAt`);
    if (!CONFIDENCE.includes(o.sourceConfidence)) err(`${where}: 非法 sourceConfidence=${o.sourceConfidence}`);
    if (!COMMERCIAL.includes(o.commercialUse)) err(`${where}: 非法 commercialUse=${o.commercialUse}`);
    if (!PRIVACY.includes(o.privacyRiskLevel)) err(`${where}: 非法 privacyRiskLevel=${o.privacyRiskLevel}`);
    if (o.openaiCompatible !== undefined && typeof o.openaiCompatible !== "boolean")
      err(`${where}: openaiCompatible 必须为布尔`);
    if (o.status !== "ended" && !o.evidenceUrl) warn(`${where}: 非已结束但缺 evidenceUrl`);

    // 未来日期
    for (const f of ["lastCheckedAt", "verifiedAt"]) {
      if (o[f] && new Date(o[f]).getTime() > Date.now()) err(`${where}: ${f} 为未来日期 ${o[f]}`);
    }
    // 屏蔽域检查
    for (const u of [o.officialUrl, o.evidenceUrl, o.officialTermsUrl]) {
      if (u && blocked.has(hostOf(u))) err(`${where}: 命中屏蔽域 ${hostOf(u)}`);
    }
    // 需登录确认时不应标为已验证
    if (o.sourceConfidence === "needs-login" && o.status === "verified")
      warn(`${where}: 需登录确认却标为 verified`);
  }

  // 3. history.jsonl 可解析
  const hp = path.join(DATA, "history.jsonl");
  if (fs.existsSync(hp)) {
    fs.readFileSync(hp, "utf8").trim().split("\n").filter(Boolean).forEach((line, i) => {
      try {
        const e = JSON.parse(line);
        if (!e.date || !e.type || !e.note) err(`history.jsonl 第 ${i + 1} 行缺字段`);
      } catch {
        err(`history.jsonl 第 ${i + 1} 行不是合法 JSON`);
      }
    });
  }

  console.log(`\n校验完成：offers=${reg.offers?.length || 0}，错误=${errors}，警告=${warnings}`);
  if (errors > 0) process.exit(1);
}

main();
