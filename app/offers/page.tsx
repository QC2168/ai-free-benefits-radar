import { Suspense } from "react";
import OffersBrowser from "@/components/OffersBrowser";
import { getAllOffers } from "@/lib/data";

export const metadata = {
  title: "权益目录",
  description: "按类型、类别、地区、绑卡、商用、OpenAI 兼容与状态筛选 AI 免费权益。"
};

export default function OffersPage() {
  const offers = getAllOffers();
  return (
    <div className="container-page py-8">
      <h1 className="mb-1 text-2xl font-bold text-ink">权益目录</h1>
      <p className="mb-6 text-sm text-ink-faint">
        只收录官方可验证权益。筛选后点击条目查看详情与官方来源。
      </p>
      <Suspense fallback={<p className="text-ink-faint">加载中…</p>}>
        <OffersBrowser offers={offers} />
      </Suspense>
    </div>
  );
}
