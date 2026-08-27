import Link from "next/link";
import { getHomeSections } from "@/lib/data";
import { BeginnerCard, OfferCard } from "@/components/Badges";
import { type Category } from "@/lib/types";

const CATEGORIES: { key: Category; href: string; emoji: string; label: string; desc: string }[] = [
  { key: "llm-api", href: "/offers?category=llm-api", emoji: "💬", label: "聊天 / 写代码", desc: "对话、写代码用的 AI 模型接口" },
  { key: "coding-agent", href: "/offers?category=coding-agent", emoji: "🛠️", label: "AI 写代码工具", desc: "帮你自动写代码的助手" },
  { key: "image", href: "/offers?category=image", emoji: "🎨", label: "画图", desc: "文生图、图像生成" },
  { key: "audio", href: "/offers?category=audio", emoji: "🔊", label: "语音 / 配音", desc: "语音识别、合成、配音" },
  { key: "vector", href: "/offers?category=vector", emoji: "🔎", label: "向量检索", desc: "嵌入、知识库检索" },
  { key: "cloud", href: "/offers?category=cloud", emoji: "☁️", label: "云额度", desc: "云平台免费额度" }
];

export default function HomePage() {
  const s = getHomeSections();

  return (
    <div className="container-page py-8">
      {/* 免责声明 */}
      <div className="mb-8 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        <b>免责声明：</b>
        权益与价格可能随时变动，<b>一切以官方页面为准</b>。本站只收录官方可验证权益，不收录共享 Key、
        账号转卖、破解、绕过地区限制、多账号套利、来源不明中转站或违反服务条款的玩法。
      </div>

      {/* 小白省心首选：首屏直给结论，v1 只露推荐项 */}
      {s.beginnerPicks.length > 0 && (
        <section className="mb-10">
          <h2 className="text-xl font-bold text-ink">🙋 小白省心首选</h2>
          <p className="mb-4 mt-1 text-sm text-ink-faint">
            注册就能用、不绑卡，聊天和写代码都行。先从这几个试起：
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {s.beginnerPicks.map((o) => (
              <BeginnerCard key={o.id} offer={o} />
            ))}
          </div>
          <p className="mt-3 text-xs text-ink-faint">
            图像 / 语音 / AI 写代码工具等更多权益陆续收录中。本站只收官方可验证的免费档，不收录任何"薅羊毛"或违规玩法。
          </p>
        </section>
      )}

      {/* 30 秒可达：无需绑卡 + 当前有效 */}
      <section className="mb-10">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-lg font-semibold text-ink">⚡ 无需绑卡 · 当前有效</h2>
          <Link href="/offers?requiresCard=no" className="text-sm text-brand-600">
            查看全部 →
          </Link>
        </div>
        <p className="mb-3 text-sm text-ink-faint">30 秒内找到能直接上手、不绑卡的选项。</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {s.noCardActive.map((o) => (
            <OfferCard key={o.id} offer={o} />
          ))}
        </div>
      </section>

      {/* 四区块 */}
      <div className="mb-10 grid gap-6 lg:grid-cols-2">
        <Section title="🆕 今日新增" items={s.newlyAdded} />
        <Section title="🔁 最近变更" items={s.recentlyChanged} />
        <Section title="⏳ 即将到期" items={s.endingSoon} emptyHint="暂无即将到期条目" />
        <Section title="🔥 热门推荐" items={s.popular} />
      </div>

      {/* 分类入口 */}
      <section>
        <h2 className="mb-3 text-lg font-semibold text-ink">按你想做的事挑</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((c) => (
            <Link
              key={c.key}
              href={c.href}
              className="rounded-xl border border-gray-200 bg-white p-4 transition hover:border-brand-300 hover:shadow-sm"
            >
              <div className="font-medium text-ink">
                {c.emoji} {c.label}
              </div>
              <div className="text-xs text-ink-faint">{c.desc}</div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function Section({
  title,
  items,
  emptyHint
}: {
  title: string;
  items: ReturnType<typeof getHomeSections>["newlyAdded"];
  emptyHint?: string;
}) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-4">
      <h3 className="mb-3 font-semibold text-ink">{title}</h3>
      {items.length === 0 ? (
        <p className="text-sm text-ink-faint">{emptyHint ?? "暂无"}</p>
      ) : (
        <ul className="space-y-2">
          {items.map((o) => (
            <li key={o.id}>
              <Link href={`/offers/${o.id}`} className="text-sm text-ink hover:text-brand-700">
                {o.productName}
                <span className="ml-2 text-ink-faint">· {o.summary}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
