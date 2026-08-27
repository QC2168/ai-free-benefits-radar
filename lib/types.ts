// 数据模型：直接映射 brief 中的 Offer schema，YAML 化后在构建期加载。
// 状态、类型、类别、地区等枚举保持与 UI 文案一致。

export type Status = "verified" | "review" | "ending" | "ended";
// verified=已验证  review=待复核  ending=即将结束  ended=已结束

// 小白省心度：编辑手标（明确是编辑判断，不是官方事实）。
// recommended=省心首选（推荐）  caution=谨慎使用  avoid=先别碰
export type BeginnerTier = "recommended" | "caution" | "avoid";

export type OfferType =
  | "long-term" // 长期免费
  | "signup" // 注册赠送
  | "limited" // 限时活动
  | "student" // 学生优惠
  | "oss-program"; // 开源计划

export type Category =
  | "llm-api" // LLM API
  | "coding-agent" // AI Coding
  | "image" // 图像
  | "audio" // 语音
  | "vector" // 向量
  | "cloud"; // 云平台

export type Region = "cn" | "global" | "specific"; // 中国大陆 / 全球 / 特定

export type CommercialUse = "allowed" | "restricted" | "prohibited" | "unknown";

export type PrivacyRisk = "low" | "medium" | "high" | "unknown";

export type SourceConfidence = "high" | "medium" | "low" | "needs-login";

export type ChangeType = "added" | "modified" | "expired" | "restored";

export interface ChangeEntry {
  date: string; // YYYY-MM-DD
  type: ChangeType;
  note: string;
  evidenceUrl?: string;
}

export interface Offer {
  id: string;
  providerName: string;
  productName: string;
  category: Category;
  region: Region;
  regionNote?: string;
  offerType: OfferType;
  status: Status;
  summary: string; // 一句话摘要
  benefitDescription: string; // 当前权益内容
  currency?: string;
  creditAmount?: number;
  quotaDescription?: string; // 配额限制
  models?: string[]; // 适用模型
  requiresCard: boolean;
  requiresPhone?: boolean;
  requiresInvite?: boolean;
  requiresEnterprise?: boolean;
  eligibleUsers?: string; // 适用人群
  commercialUse: CommercialUse;
  dataPolicySummary?: string;
  privacyRiskLevel: PrivacyRisk;
  startAt?: string;
  endAt?: string; // 领取截止 / 有效期
  officialUrl: string; // 官方网站
  officialTermsUrl?: string;
  evidenceUrl?: string; // 官方证据页（价格/公告/文档）
  logo?: string;
  apiEndpoint?: string;
  openaiCompatible?: boolean;
  lastCheckedAt: string; // 最后自动检测时间
  verifiedAt?: string; // 最后人工核验时间
  verifiedBy?: string;
  sourceConfidence: SourceConfidence;
  editorRating?: number; // 1-5，仅编辑判断
  editorVerdict?: string; // 编辑推荐结论
  beginnerTier?: BeginnerTier; // 小白省心度：编辑手标
  beginnerReason?: string; // 一句话小白视角理由（编辑判断）
  riskNotes?: string; // 风险提示
  changeLog: ChangeEntry[];
}

// 策展文件（复刻参考仓库的 blocklist / watchlist / dismissed / sources）
export interface BlockEntry {
  domain: string;
  reason: string;
}
export interface WatchEntry {
  name: string;
  why: string;
  checkedOn: string;
  reopenIf: string;
}
export interface DismissedEntry {
  service: string;
  decision: string;
  reason: string;
}
export interface SourceEntry {
  name: string;
  url: string;
  note?: string;
}

export interface Registry {
  offers: Offer[];
  blocklist: BlockEntry[];
  watchlist: WatchEntry[];
  dismissed: DismissedEntry[];
  sources: SourceEntry[];
}

// ---- 展示用中文映射 ----
export const STATUS_LABEL: Record<Status, string> = {
  verified: "已验证",
  review: "待复核",
  ending: "即将结束",
  ended: "已结束"
};
export const BEGINNER_TIER_LABEL: Record<BeginnerTier, string> = {
  recommended: "省心首选",
  caution: "谨慎",
  avoid: "先别碰"
};
export const OFFERTYPE_LABEL: Record<OfferType, string> = {
  "long-term": "长期免费",
  signup: "注册赠送",
  limited: "限时活动",
  student: "学生优惠",
  "oss-program": "开源计划"
};
export const CATEGORY_LABEL: Record<Category, string> = {
  "llm-api": "LLM API",
  "coding-agent": "AI Coding",
  image: "图像",
  audio: "语音",
  vector: "向量",
  cloud: "云平台"
};
export const REGION_LABEL: Record<Region, string> = {
  cn: "中国大陆",
  global: "全球",
  specific: "特定地区"
};
export const COMMERCIAL_LABEL: Record<CommercialUse, string> = {
  allowed: "允许商用",
  restricted: "限制商用",
  prohibited: "禁止商用",
  unknown: "未明确"
};
export const PRIVACY_LABEL: Record<PrivacyRisk, string> = {
  low: "低",
  medium: "中",
  high: "高",
  unknown: "未知"
};
export const CONFIDENCE_LABEL: Record<SourceConfidence, string> = {
  high: "高（官方页可抓）",
  medium: "中（需交叉确认）",
  low: "低（线索来源）",
  "needs-login": "需登录确认"
};
export const CHANGETYPE_LABEL: Record<ChangeType, string> = {
  added: "新增",
  modified: "修改",
  expired: "失效",
  restored: "恢复"
};
