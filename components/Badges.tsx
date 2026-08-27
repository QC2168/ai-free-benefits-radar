import Link from "next/link";
import type { Offer, Status } from "@/lib/types";
import { COMMERCIAL_LABEL, OFFERTYPE_LABEL, REGION_LABEL, STATUS_LABEL } from "@/lib/types";

const STATUS_CLASS: Record<Status, string> = {
  verified: "badge-verified",
  review: "badge-review",
  ending: "badge-ending",
  ended: "badge-ended"
};

export function StatusBadge({ status }: { status: Status }) {
  return <span className={`badge ${STATUS_CLASS[status]}`}>{STATUS_LABEL[status]}</span>;
}

export function CardBadge({ requiresCard }: { requiresCard: boolean }) {
  return requiresCard ? (
    <span className="badge badge-card">需绑卡</span>
  ) : (
    <span className="badge badge-nocard">无需绑卡</span>
  );
}

export function OfferTags({ offer }: { offer: Offer }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      <StatusBadge status={offer.status} />
      <span className="badge bg-gray-100 text-gray-600">{OFFERTYPE_LABEL[offer.offerType]}</span>
      <span className="badge bg-gray-100 text-gray-600">{REGION_LABEL[offer.region]}</span>
      <CardBadge requiresCard={offer.requiresCard} />
      {offer.commercialUse === "allowed" && (
        <span className="badge bg-gray-100 text-gray-600">{COMMERCIAL_LABEL[offer.commercialUse]}</span>
      )}
      {offer.openaiCompatible && <span className="badge bg-brand-50 text-brand-700">OpenAI 兼容</span>}
    </div>
  );
}

export function OfferCard({ offer }: { offer: Offer }) {
  return (
    <Link
      href={`/offers/${offer.id}`}
      className="block rounded-xl border border-gray-200 bg-white p-4 transition hover:border-brand-300 hover:shadow-sm"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-ink">{offer.productName}</h3>
          <p className="text-xs text-ink-faint">{offer.providerName}</p>
        </div>
        {offer.editorRating != null && (
          <span className="shrink-0 text-sm font-medium text-brand-600">★ {offer.editorRating}</span>
        )}
      </div>
      <p className="mt-2 text-sm text-ink-soft">{offer.summary}</p>
      <div className="mt-3">
        <OfferTags offer={offer} />
      </div>
      <p className="mt-3 text-xs text-ink-faint">
        核验 {offer.verifiedAt ?? offer.lastCheckedAt}
        {offer.sourceConfidence === "needs-login" && " · 需登录确认"}
      </p>
    </Link>
  );
}
