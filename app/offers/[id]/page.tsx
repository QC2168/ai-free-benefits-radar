import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllOffers, getOfferById } from "@/lib/data";
import {
  CATEGORY_LABEL,
  COMMERCIAL_LABEL,
  CONFIDENCE_LABEL,
  OFFERTYPE_LABEL,
  PRIVACY_LABEL,
  REGION_LABEL,
  Status,
  CHANGETYPE_LABEL
} from "@/lib/types";
import { OfferTags, StatusBadge } from "@/components/Badges";

export function generateStaticParams() {
  return getAllOffers().map((o) => ({ id: o.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = getOfferById(id);
  if (!o) return {};
  return { title: o.productName, description: o.summary };
}

export default async function OfferDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const o = getOfferById(id);
  if (!o) notFound();

  const issueUrl = `https://github.com/your-org/ai-free-benefits-radar/issues/new?title=${encodeURIComponent(
    `[报错] ${o.productName} 权益失效或信息有误`
  )}&body=${encodeURIComponent(`条目 ID: ${o.id}\n官方来源: ${o.evidenceUrl}\n问题描述:`)}`;

  return (
    <div className="container-page max-w-3xl py-8">
      <Link href="/offers" className="text-sm text-brand-600">
        ← 返回权益目录
      </Link>

      <div className="mt-4 rounded-2xl border border-gray-200 bg-white p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-ink">{o.productName}</h1>
            <p className="text-sm text-ink-faint">{o.providerName}</p>
          </div>
          <a
            href={o.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 rounded-md bg-brand-600 px-3 py-1.5 text-sm text-white hover:bg-brand-700"
          >
            官方网站 ↗
          </a>
        </div>

        <div className="mt-3">
          {o.beginnerTier === "recommended" && (
            <span className="badge bg-emerald-500 text-white">✅ 省心首选</span>
          )}
          <OfferTags offer={o} />
        </div>

        <p className="mt-4 text-ink">{o.summary}</p>

        <Section title="当前权益内容">
          <p className="text-ink-soft">{o.benefitDescription}</p>
        </Section>

        {o.models && o.models.length > 0 && (
          <Section title="适用模型 / 产品">
            <div className="flex flex-wrap gap-2">
              {o.models.map((m) => (
                <span key={m} className="rounded-md bg-canvas px-2 py-1 text-xs text-ink-soft">
                  {m}
                </span>
              ))}
            </div>
          </Section>
        )}

        <Section title="配额限制">{o.quotaDescription ?? "—"}</Section>

        <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 text-sm sm:grid-cols-3">
          <Field label="权益类型" value={OFFERTYPE_LABEL[o.offerType]} />
          <Field label="类别" value={CATEGORY_LABEL[o.category]} />
          <Field
            label="地区"
            value={o.regionNote ? `${REGION_LABEL[o.region]}（${o.regionNote}）` : REGION_LABEL[o.region]}
          />
          <Field label="需信用卡" value={o.requiresCard ? "是" : "否"} />
          <Field label="需手机号" value={o.requiresPhone ? "是" : "否"} />
          <Field label="需邀请码" value={o.requiresInvite ? "是" : "否"} />
          <Field label="需企业认证" value={o.requiresEnterprise ? "是" : "否"} />
          <Field label="允许商用" value={COMMERCIAL_LABEL[o.commercialUse]} />
          <Field label="OpenAI 兼容" value={o.openaiCompatible ? "是" : "否"} />
          {o.eligibleUsers && <Field label="适用人群" value={o.eligibleUsers} />}
          {o.startAt && <Field label="开始时间" value={o.startAt} />}
          {o.endAt && <Field label="截止 / 到期" value={o.endAt} />}
          <Field label="隐私风险" value={PRIVACY_LABEL[o.privacyRiskLevel]} />
          {o.apiEndpoint && <Field label="API Endpoint" value={o.apiEndpoint} mono />}
        </dl>

        <Section title="数据与隐私注意事项">
          <p className="text-ink-soft">{o.dataPolicySummary ?? "以官方隐私政策为准。"}</p>
        </Section>

        <Section title="风险提示">
          <p className="text-ink-soft">{o.riskNotes ?? "免费不等于适合生产，请评估稳定性与限流。"}</p>
        </Section>

        {/* 核验信息：事实与编辑判断分开 */}
        <div className="mt-5 rounded-lg bg-canvas p-4 text-sm">
          <div className="mb-2 font-medium text-ink">核验信息</div>
          <div className="grid grid-cols-2 gap-y-2 text-ink-soft">
            <span>状态</span>
            <span><StatusBadge status={o.status as Status} /></span>
            <span>最后自动检测</span>
            <span>{o.lastCheckedAt}</span>
            <span>最后人工核验</span>
            <span>{o.verifiedAt ?? "—"}</span>
            <span>核验人</span>
            <span>{o.verifiedBy ?? "—"}</span>
            <span>来源可信度</span>
            <span>{CONFIDENCE_LABEL[o.sourceConfidence]}</span>
          </div>
        </div>

        {o.editorRating != null && (
          <Section title={`编辑推荐结论（★ ${o.editorRating}）`}>
            <p className="text-ink-soft">{o.editorVerdict ?? "—"}</p>
            <p className="mt-2 text-xs text-ink-faint">
              编辑判断为主观意见，不代表官方立场，不构成使用建议。
            </p>
          </Section>
        )}

        {/* 历史变更 */}
        <Section title="历史变更记录">
          <ul className="space-y-2 text-sm">
            {o.changeLog.map((c, i) => (
              <li key={i} className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
                  {CHANGETYPE_LABEL[c.type]}
                </span>
                <span className="text-ink-faint">{c.date}</span>
                <span className="text-ink-soft">{c.note}</span>
                {c.evidenceUrl && (
                  <a href={c.evidenceUrl} target="_blank" rel="noopener noreferrer" className="text-brand-600">
                    证据 ↗
                  </a>
                )}
              </li>
            ))}
          </ul>
        </Section>

        {/* 官方来源 */}
        <Section title="官方来源">
          <ul className="space-y-1 text-sm">
            <li>
              <a href={o.evidenceUrl} target="_blank" rel="noopener noreferrer" className="text-brand-600">
                证据页（价格 / 公告 / 文档）↗
              </a>
            </li>
            {o.officialTermsUrl && (
              <li>
                <a href={o.officialTermsUrl} target="_blank" rel="noopener noreferrer" className="text-brand-600">
                  服务条款 / 计费说明 ↗
                </a>
              </li>
            )}
            <li>
              <a href={o.officialUrl} target="_blank" rel="noopener noreferrer" className="text-brand-600">
                官方网站 ↗
              </a>
            </li>
          </ul>
        </Section>
      </div>

      <div className="mt-4 flex justify-end">
        <a
          href={issueUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-md border border-rose-300 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50"
        >
          报错 / 失效
        </a>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-5">
      <h2 className="mb-1.5 text-sm font-semibold text-ink">{title}</h2>
      {children}
    </div>
  );
}

function Field({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <>
      <dt className="text-ink-faint">{label}</dt>
      <dd className={mono ? "break-all font-mono text-xs text-ink" : "text-ink"}>{value}</dd>
    </>
  );
}
