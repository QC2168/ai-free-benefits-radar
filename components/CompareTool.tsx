"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Offer } from "@/lib/types";
import { COMMERCIAL_LABEL, PRIVACY_LABEL } from "@/lib/types";
import { StatusBadge } from "@/components/Badges";

export default function CompareTool({ offers }: { offers: Offer[] }) {
  const initial = offers.filter((o) => o.status === "verified").slice(0, 3).map((o) => o.id);
  const [selected, setSelected] = useState<string[]>(initial);

  const toggle = (id: string) => {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 5) return prev; // 最多对比 5 个
      return [...prev, id];
    });
  };

  const chosen = useMemo(
    () => offers.filter((o) => selected.includes(o.id)),
    [offers, selected]
  );

  return (
    <div>
      <div className="mb-4 rounded-lg border border-gray-200 bg-white p-4">
        <div className="mb-2 text-sm font-medium text-ink">选择要对比的权益（最多 5 个）</div>
        <div className="flex flex-wrap gap-2">
          {offers.map((o) => (
            <button
              key={o.id}
              onClick={() => toggle(o.id)}
              className={`rounded-full border px-3 py-1 text-sm ${
                selected.includes(o.id)
                  ? "border-brand-500 bg-brand-50 text-brand-700"
                  : "border-gray-200 text-ink-soft hover:border-brand-300"
              }`}
            >
              {o.productName}
            </button>
          ))}
        </div>
      </div>

      {chosen.length === 0 ? (
        <p className="rounded-xl border border-dashed border-gray-200 bg-white p-8 text-center text-ink-faint">
          请至少选择 1 个权益进行对比。
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-left">
                <th className="sticky left-0 bg-white p-3 font-medium text-ink-soft">对比项</th>
                {chosen.map((o) => (
                  <th key={o.id} className="p-3">
                    <Link href={`/offers/${o.id}`} className="font-semibold text-ink hover:text-brand-700">
                      {o.productName}
                    </Link>
                    <div className="mt-1">
                      <StatusBadge status={o.status} />
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <Row label="免费额度 / 限流" values={chosen.map((o) => o.quotaDescription ?? "—")} />
              <Row label="适用模型" values={chosen.map((o) => (o.models ?? []).join("、") || "—")} />
              <Row label="需绑卡" values={chosen.map((o) => (o.requiresCard ? "是" : "否"))} />
              <Row label="OpenAI 兼容" values={chosen.map((o) => (o.openaiCompatible ? "是" : "否"))} />
              <Row label="允许商用" values={chosen.map((o) => COMMERCIAL_LABEL[o.commercialUse])} />
              <Row label="隐私风险" values={chosen.map((o) => PRIVACY_LABEL[o.privacyRiskLevel])} />
              <Row label="数据训练" values={chosen.map((o) => o.dataPolicySummary ?? "以官方为准")} />
              <Row
                label="性价比（编辑）"
                values={chosen.map(
                  (o) =>
                    o.editorRating != null
                      ? `★ ${o.editorRating}`
                      : "—"
                )}
              />
              <Row label="编辑结论" values={chosen.map((o) => o.editorVerdict ?? "—")} />
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-4 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
        <b>关于"性价比"：</b>
        评分（★ 1–5）是编辑基于综合可用性（模型覆盖、限流、绑卡、稳定性、商用）的主观判断，
        <b>不是客观指标</b>，也不构成使用建议。请结合自身场景与官方最新条款判断。
      </p>
    </div>
  );
}

function Row({ label, values }: { label: string; values: string[] }) {
  return (
    <tr className="border-b border-gray-100 align-top">
      <td className="sticky left-0 bg-white p-3 font-medium text-ink-soft">{label}</td>
      {values.map((v, i) => (
        <td key={i} className="p-3 text-ink-soft">
          {v}
        </td>
      ))}
    </tr>
  );
}
