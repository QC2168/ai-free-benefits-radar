"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import type { Category, Offer, OfferType, Region, Status } from "@/lib/types";
import {
  CATEGORY_LABEL,
  OFFERTYPE_LABEL,
  REGION_LABEL,
  STATUS_LABEL
} from "@/lib/types";
import { OfferTags } from "@/components/Badges";

type SortKey = "verified" | "rating" | "ending";

const OFFER_TYPES = Object.keys(OFFERTYPE_LABEL) as OfferType[];
const CATEGORIES = Object.keys(CATEGORY_LABEL) as Category[];
const REGIONS = Object.keys(REGION_LABEL) as Region[];
const STATUSES = Object.keys(STATUS_LABEL) as Status[];

export default function OffersBrowser({ offers }: { offers: Offer[] }) {
  const sp = useSearchParams();
  const [type, setType] = useState<OfferType | "">((sp.get("offerType") as OfferType) ?? "");
  const [category, setCategory] = useState<Category | "">((sp.get("category") as Category) ?? "");
  const [region, setRegion] = useState<Region | "">((sp.get("region") as Region) ?? "");
  const [status, setStatus] = useState<Status | "">((sp.get("status") as Status) ?? "");
  const [card, setCard] = useState<"" | "yes" | "no">(sp.get("requiresCard") === "no" ? "no" : "");
  const [commercial, setCommercial] = useState<"" | "allowed">("");
  const [openai, setOpenai] = useState(false);
  const [sort, setSort] = useState<SortKey>("verified");

  const filtered = useMemo(() => {
    let list = offers.filter((o) => {
      if (type && o.offerType !== type) return false;
      if (category && o.category !== category) return false;
      if (region && o.region !== region) return false;
      if (status && o.status !== status) return false;
      if (card === "no" && o.requiresCard) return false;
      if (card === "yes" && !o.requiresCard) return false;
      if (commercial === "allowed" && o.commercialUse !== "allowed") return false;
      if (openai && !o.openaiCompatible) return false;
      return true;
    });
    list = [...list].sort((a, b) => {
      if (sort === "rating") return (b.editorRating ?? 0) - (a.editorRating ?? 0);
      if (sort === "ending")
        return (a.endAt ?? "9999").localeCompare(b.endAt ?? "9999");
      return (b.verifiedAt ?? b.lastCheckedAt).localeCompare(a.verifiedAt ?? a.lastCheckedAt);
    });
    return list;
  }, [offers, type, category, region, status, card, commercial, openai, sort]);

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      {/* 筛选侧栏 */}
      <aside className="space-y-4 rounded-xl border border-gray-200 bg-white p-4 text-sm">
        <Filter label="类型">
          <Select value={type} onChange={(v) => setType(v as OfferType | "")} options={OFFER_TYPES} labels={OFFERTYPE_LABEL} />
        </Filter>
        <Filter label="类别">
          <Select value={category} onChange={(v) => setCategory(v as Category | "")} options={CATEGORIES} labels={CATEGORY_LABEL} />
        </Filter>
        <Filter label="地区">
          <Select value={region} onChange={(v) => setRegion(v as Region | "")} options={REGIONS} labels={REGION_LABEL} />
        </Filter>
        <Filter label="状态">
          <Select value={status} onChange={(v) => setStatus(v as Status | "")} options={STATUSES} labels={STATUS_LABEL} />
        </Filter>
        <Filter label="信用卡">
          <Select
            value={card}
            onChange={(v) => setCard(v as "" | "yes" | "no")}
            options={["", "no", "yes"]}
            labels={{ "": "不限", no: "无需绑卡", yes: "需绑卡" }}
          />
        </Filter>
        <Filter label="商用">
          <Select
            value={commercial}
            onChange={(v) => setCommercial(v as "" | "allowed")}
            options={["", "allowed"]}
            labels={{ "": "不限", allowed: "允许商用" }}
          />
        </Filter>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={openai} onChange={(e) => setOpenai(e.target.checked)} />
          OpenAI 兼容
        </label>
        <Filter label="排序">
          <Select
            value={sort}
            onChange={(v) => setSort(v as SortKey)}
            options={["verified", "rating", "ending"]}
            labels={{ verified: "最近核验", rating: "编辑评分", ending: "即将到期" }}
          />
        </Filter>
        <button
          onClick={() => {
            setType(""); setCategory(""); setRegion(""); setStatus(""); setCard(""); setCommercial(""); setOpenai(false);
          }}
          className="w-full rounded-md border border-gray-200 py-1.5 text-ink-soft hover:bg-canvas"
        >
          重置筛选
        </button>
      </aside>

      {/* 结果 */}
      <div>
        <p className="mb-3 text-sm text-ink-faint">共 {filtered.length} 条</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map((o) => (
            <Link
              key={o.id}
              href={`/offers/${o.id}`}
              className="block rounded-xl border border-gray-200 bg-white p-4 transition hover:border-brand-300 hover:shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-ink">{o.productName}</h3>
                  <p className="text-xs text-ink-faint">{o.providerName}</p>
                </div>
                {o.editorRating != null && (
                  <span className="shrink-0 text-sm font-medium text-brand-600">★ {o.editorRating}</span>
                )}
              </div>
              <p className="mt-2 text-sm text-ink-soft">{o.summary}</p>
              <div className="mt-3">
                <OfferTags offer={o} />
              </div>
            </Link>
          ))}
        </div>
        {filtered.length === 0 && (
          <p className="rounded-xl border border-dashed border-gray-200 bg-white p-8 text-center text-ink-faint">
            没有符合条件的条目。试试放宽筛选。
          </p>
        )}
      </div>
    </div>
  );
}

function Filter({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-1 font-medium text-ink-soft">{label}</div>
      {children}
    </div>
  );
}

function Select<T extends string>({
  value,
  onChange,
  options,
  labels
}: {
  value: T;
  onChange: (v: T) => void;
  options: T[];
  labels: Record<string, string>;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as T)}
      className="w-full rounded-md border border-gray-200 bg-white px-2 py-1.5 text-ink"
    >
      {options.map((o) => (
        <option key={o} value={o}>
          {labels[o] ?? o}
        </option>
      ))}
    </select>
  );
}
