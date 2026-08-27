import CompareTool from "@/components/CompareTool";
import { getAllOffers } from "@/lib/data";

export const metadata = {
  title: "对比",
  description: "并排比较多个 AI 免费权益的额度、限流、模型、绑卡、隐私、稳定性与商用限制。"
};

export default function ComparePage() {
  const offers = getAllOffers();
  return (
    <div className="container-page py-8">
      <h1 className="mb-1 text-2xl font-bold text-ink">权益对比</h1>
      <p className="mb-6 text-sm text-ink-faint">
        比较免费额度、限流、模型质量、绑卡、隐私、稳定性与商用限制。"性价比"为编辑主观判断，依据已显性说明。
      </p>
      <CompareTool offers={offers} />
    </div>
  );
}
