import fs from "node:fs";
import path from "node:path";
import yaml from "js-yaml";
import type { ChangeEntry, Offer, Registry } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const REGISTRY_PATH = path.join(DATA_DIR, "registry.yaml");
const HISTORY_PATH = path.join(DATA_DIR, "history.jsonl");

function loadRegistry(): Registry {
  const raw = fs.readFileSync(REGISTRY_PATH, "utf8");
  const doc = yaml.load(raw) as Partial<Registry>;
  return {
    offers: doc.offers ?? [],
    blocklist: doc.blocklist ?? [],
    watchlist: doc.watchlist ?? [],
    dismissed: doc.dismissed ?? [],
    sources: doc.sources ?? []
  };
}

// 带缓存的简单单例（构建期足够）
let _registry: Registry | null = null;
export function getRegistry(): Registry {
  if (!_registry) _registry = loadRegistry();
  return _registry;
}

export function getAllOffers(): Offer[] {
  return getRegistry().offers;
}

export function getOfferById(id: string): Offer | undefined {
  return getAllOffers().find((o) => o.id === id);
}

// 仅返回活跃（非已结束）条目用于目录/首页
export function getActiveOffers(): Offer[] {
  return getAllOffers().filter((o) => o.status !== "ended");
}

// 全局变更流：优先读 history.jsonl，否则由每个 offer 的 changeLog 聚合
export function getGlobalChangeLog(): ChangeEntry[] {
  const events: ChangeEntry[] = [];
  if (fs.existsSync(HISTORY_PATH)) {
    const lines = fs.readFileSync(HISTORY_PATH, "utf8").trim().split("\n").filter(Boolean);
    for (const line of lines) {
      try {
        events.push(JSON.parse(line) as ChangeEntry);
      } catch {
        /* 跳过损坏行 */
      }
    }
  } else {
    for (const o of getAllOffers()) {
      for (const c of o.changeLog ?? []) events.push(c);
    }
  }
  return events.sort((a, b) => (a.date < b.date ? 1 : -1));
}

// 首页派生区块
export interface HomeSections {
  newlyAdded: Offer[];
  endingSoon: Offer[];
  recentlyChanged: Offer[];
  popular: Offer[];
  noCardActive: Offer[]; // 30 秒可达：无需绑卡 + 当前有效
  beginnerPicks: Offer[]; // 小白省心首选（编辑手标 recommended）
}

export function getHomeSections(): HomeSections {
  const active = getActiveOffers();
  const sortedByDate = [...active].sort((a, b) =>
    (b.verifiedAt ?? b.lastCheckedAt) < (a.verifiedAt ?? a.lastCheckedAt) ? -1 : 1
  );
  const endingSoon = active
    .filter((o) => o.status === "ending" || (o.endAt && isWithinDays(o.endAt, 30)))
    .sort((a, b) => (a.endAt ?? "").localeCompare(b.endAt ?? ""));
  const noCardActive = active
    .filter((o) => !o.requiresCard && o.status !== "review")
    .sort((a, b) => (b.editorRating ?? 0) - (a.editorRating ?? 0));

  return {
    newlyAdded: sortedByDate.slice(0, 6),
    endingSoon: endingSoon.slice(0, 6),
    recentlyChanged: sortedByDate.slice(0, 6),
    popular: [...active].sort((a, b) => (b.editorRating ?? 0) - (a.editorRating ?? 0)).slice(0, 6),
    noCardActive,
    beginnerPicks: active.filter((o) => o.beginnerTier === "recommended")
  };
}

function isWithinDays(dateStr: string, days: number): boolean {
  const d = new Date(dateStr).getTime();
  if (Number.isNaN(d)) return false;
  const now = Date.now();
  return d - now >= 0 && d - now <= days * 86400000;
}
