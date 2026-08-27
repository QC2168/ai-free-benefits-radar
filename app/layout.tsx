import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "AI 免费权益雷达",
    template: "%s · AI 免费权益雷达"
  },
  description:
    "官方来源优先、人工审核发布的 AI 免费权益比较站。只收录可验证的免费额度、长期免费层、限时活动与学生/开发者优惠，不收录任何违规玩法。",
  keywords: ["AI", "免费额度", "LLM API", "AI Coding", "免费层", "学生优惠", "开源"],
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "zh_CN",
    siteName: "AI 免费权益雷达",
    title: "AI 免费权益雷达",
    description:
      "官方来源优先、人工审核发布的 AI 免费权益比较站。分清长期免费、注册送额、限时活动与高风险中转。"
  },
  twitter: { card: "summary_large_image" }
};

const NAV = [
  { href: "/", label: "首页" },
  { href: "/offers", label: "权益目录" },
  { href: "/compare", label: "对比" },
  { href: "/changelog", label: "更新日志" }
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen flex flex-col">
        <header className="sticky top-0 z-20 border-b border-gray-200 bg-white/90 backdrop-blur">
          <div className="container-page flex h-14 items-center justify-between">
            <Link href="/" className="flex items-center gap-2 font-semibold text-ink">
              <span className="text-brand-600">◎</span>
              <span>AI 免费权益雷达</span>
            </Link>
            <nav className="flex items-center gap-1 text-sm">
              {NAV.map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  className="rounded-md px-3 py-1.5 text-ink-soft hover:bg-canvas hover:text-ink"
                >
                  {n.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="border-t border-gray-200 bg-white">
          <div className="container-page flex flex-col gap-2 py-6 text-xs text-ink-faint">
            <p>
              本站只收录官方可验证权益。权益与价格可能随时变动，<b className="text-ink-soft">一切以官方页面为准</b>。
            </p>
            <p>
              不收录共享 Key、账号转卖、破解、绕过地区限制、多账号套利、来源不明中转站或违反服务条款的玩法。
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
