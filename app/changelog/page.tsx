import { getGlobalChangeLog } from "@/lib/data";
import { CHANGETYPE_LABEL, ChangeType } from "@/lib/types";

export const metadata = {
  title: "更新日志",
  description: "新增、修改、失效、恢复四类变更，每条关联官方证据。支持 RSS 与邮件订阅。"
};

const TYPE_CLASS: Record<ChangeType, string> = {
  added: "bg-emerald-50 text-emerald-700",
  modified: "bg-blue-50 text-blue-700",
  expired: "bg-gray-100 text-gray-500",
  restored: "bg-purple-50 text-purple-700"
};

export default function ChangelogPage() {
  const log = getGlobalChangeLog();

  return (
    <div className="container-page max-w-3xl py-8">
      <h1 className="mb-1 text-2xl font-bold text-ink">更新日志</h1>
      <p className="mb-4 text-sm text-ink-faint">
        所有变更均可追溯至官方证据。变动后旧结论保留在历史记录中，不静默篡改。
      </p>

      <div className="mb-6 flex gap-3 text-sm">
        <a href="/feed.xml" className="rounded-md border border-gray-200 px-3 py-1.5 text-brand-600 hover:bg-canvas">
          RSS 订阅 ↗
        </a>
        <a
          href="mailto:subscribe@example.com?subject=订阅 AI 免费权益雷达更新"
          className="rounded-md border border-gray-200 px-3 py-1.5 text-brand-600 hover:bg-canvas"
        >
          邮件订阅
        </a>
      </div>

      <ol className="space-y-3">
        {log.map((c, i) => (
          <li key={i} className="rounded-xl border border-gray-200 bg-white p-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded px-2 py-0.5 text-xs font-medium ${TYPE_CLASS[c.type]}`}>
                {CHANGETYPE_LABEL[c.type]}
              </span>
              <span className="text-xs text-ink-faint">{c.date}</span>
              {c.evidenceUrl && (
                <a href={c.evidenceUrl} target="_blank" rel="noopener noreferrer" className="text-xs text-brand-600">
                  证据 ↗
                </a>
              )}
            </div>
            <p className="mt-2 text-sm text-ink-soft">{c.note}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
