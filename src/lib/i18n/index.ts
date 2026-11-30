import { derived, get, writable } from "svelte/store";
import type { UsagePeriod } from "../types/index.js";

export type LanguageSetting = "auto" | "zh" | "en";
export type Locale = "zh" | "en";

export const LANGUAGE_STORAGE_KEY = "tokenmonitor:language";
export const SUPPORTED_LANGUAGES: readonly LanguageSetting[] = ["auto", "zh", "en"] as const;

export function detectSystemLocale(navLanguage?: string | null): Locale {
  const raw =
    navLanguage !== undefined
      ? navLanguage
      : typeof navigator !== "undefined"
        ? navigator.language
        : "en";
  return typeof raw === "string" && /^zh\b/i.test(raw.trim()) ? "zh" : "en";
}

export function resolveLocale(setting: LanguageSetting, navLanguage?: string | null): Locale {
  if (setting === "zh" || setting === "en") return setting;
  return detectSystemLocale(navLanguage);
}

function readStoredLanguage(): LanguageSetting {
  try {
    if (typeof localStorage === "undefined") return "auto";
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved === "auto" || saved === "zh" || saved === "en") return saved;
  } catch {
    // Ignore storage access errors in restricted/test environments.
  }
  return "auto";
}

function syncDocumentLang(loc: Locale) {
  try {
    if (typeof document !== "undefined" && document.documentElement) {
      document.documentElement.lang = loc === "zh" ? "zh-CN" : "en";
    }
  } catch {
    // Ignore in non-DOM environments.
  }
}

export const languageSetting = writable<LanguageSetting>(readStoredLanguage());
export const locale = derived<typeof languageSetting, Locale>(languageSetting, ($setting) =>
  resolveLocale($setting),
);

syncDocumentLang(resolveLocale(get(languageSetting)));

export function setLanguage(next: LanguageSetting) {
  const normalized: LanguageSetting = SUPPORTED_LANGUAGES.includes(next) ? next : "auto";
  languageSetting.set(normalized);
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, normalized);
    }
  } catch {
    // Ignore storage errors.
  }
  syncDocumentLang(resolveLocale(normalized));
}

export interface Messages {
  // Common
  all: string;
  auto: string;
  off: string;
  none: string;
  retry: string;
  cancel: string;
  install: string;
  download: string;
  skip: string;
  dismiss: string;
  failed: string;
  loadingData: string;
  settings: string;
  calendar: string;
  devices: string;
  models: string;
  projects: string;
  noData: string;
  total: string;
  cached: string;
  copy: string;
  copied: string;
  manage: string;

  // TimeTabs
  periodUsage: string;
  periodToday: string;
  periodWtd: string;
  periodMtd: string;
  periodYtd: string;
  periodLast24h: string;
  periodLast7d: string;
  periodLastMonth: string;
  periodLastYear: string;
  periodDayShort: string;
  periodWeekShort: string;
  periodMonthShort: string;

  // DateNav
  prevPeriod: string;
  returnToCurrent: string;
  nextPeriod: string;

  // App states & empty messages
  usageWarning: string;
  refreshFailed: string;
  statuslineNeedsAttention: string;
  statuslineReinstallHint: string;
  reinstalling: string;
  reinstallStatusline: string;
  rateLimitsOffTitle: string;
  rateLimitsOffBody: string;
  enableRateLimits: string;
  rateLimitsUnavailable: string;
  rateLimitsLoadError: string;
  emptyToday: string;
  emptyWeek: string;
  emptyMonth: string;
  emptyGeneric: string;
  emptyQuietDay: string;
  emptyPeriod: string;
  providerNotInstalled: (name: string) => string;
  installClaudeHint: string;
  installCodexHint: string;
  installCursorHint: string;
  installGenericHint: string;
  noUsageDataFound: string;
  setupScreenText: string;

  // MetricsRow
  cost: string;
  overBudget: string;
  tokens: string;
  tokIn: string;
  tokOut: string;
  tokCache: string;
  filesUnit: (n: number) => string;
  fileEdits: string;
  fileEditsNote: string;
  fileEditsTitle: string;
  compCode: string;
  compDocs: string;
  compConfig: string;
  compOther: string;
  editScope: (editSessions: number, totalSessions: number, share: string) => string;

  // Chart
  chartTitle: (byTokens: boolean, segment: "model" | "device" | "project") => string;
  hideTotalLine: string;
  showTotalLine: string;
  showCost: string;
  showTokens: string;
  byModel: string;
  byDevice: string;
  byProject: string;
  showBarChart: string;
  showLineChart: string;
  showPieChart: string;

  // UsageBars
  recommended: string;
  onPace: string;
  pctUnder: (abs: number) => string;
  pctOver: (abs: number) => string;
  limitIn: (dur: string) => string;
  rateLimited: string;
  noCurrentUsage: string;
  noRateLimitData: string;
  signIn: string;
  signInToClaude: string;
  waitingForBrowser: string;
  extraUsage: string;
  onDemand: string;
  onDemandLimit: string;
  monthlyOveruseBudget: string;
  resets: string;
  availableCount: (n: number) => string;
  nextIn: (label: string) => string;
  unlimitedCredits: string;
  creditsAvailable: string;
  noCredits: string;
  creditsSuffix: string;
  includedInPlan: string;
  estimatedFromSpend: string;

  // Breakdown
  breakdown: string;
  agents: string;
  mainAgent: string;
  subagents: string;
  noProject: string;
  untitled: string;
  subagentsPct: (pct: string) => string;
  moreSmallerSessions: (n: number) => string;
  moreProjects: (n: number) => string;
  thisDevice: string;
  moreCount: (n: number) => string;

  // Calendar
  monthlyUsage: string;
  remainingSuffix: string;
  mixedUsageSources: string;
  legacyUsageCalc: string;
  weekdayHeaders: readonly string[];
  formatMonthTitle: (year: number, month1To12: number) => string;

  // DevicesView & SingleDeviceView
  loadingDevices: string;
  failedToLoadDevices: string;
  failedToLoadData: string;
  noDeviceData: string;
  configureSshHint: string;
  syncAll: string;
  syncing: string;
  syncedPrefix: string;

  // UpdateBanner
  updateFailed: string;
  installingVersion: (v: string) => string;
  updateAvailable: (v: string) => string;

  // AppearanceSettings
  appearance: string;
  language: string;
  langAuto: string;
  langZh: string;
  langEn: string;
  theme: string;
  themeLight: string;
  themeDark: string;
  themeSystem: string;
  displaySize: string;
  brandTheming: string;
  glassEffect: string;

  // Settings
  display: string;
  defaultProvider: string;
  defaultPeriod: string;
  periodMode: string;
  periodModeToDate: string;
  periodModeRolling: string;
  dailyPlan: string;
  dailyCap: string;
  currency: string;
  costAlert: string;
  visibility: string;
  headerTabs: string;
  ofCount: (a: number, b: number) => string;
  enableAtLeastOneTab: string;
  hiddenCount: (n: number) => string;
  modelsLoadFailed: string;
  noModelsDiscovered: string;
  statusDisplays: string;
  menuBar: string;
  floatingBall: string;
  bars: string;
  menuBarBars: string;
  floatingBallBars: string;
  showPercentages: string;
  format: string;
  showCostOption: string;
  precision: string;
  integrations: string;
  notConnected: string;
  officialApiKey: string;
  connected: string;
  disconnect: string;
  cursorKeyHint: string;
  cursorFindKeyBtn: string;
  cursorDashboardHint: string;
  headlessClaudeCode: string;
  codexResetWatch: string;
  codexResetWatchHint: string;
  system: string;
  launchAtLogin: string;
  showDockIcon: string;
  refresh: string;
  debugLogging: string;
  cache: string;
  importBtn: string;
  exportBtn: string;
  clearBtn: string;
  clearedDone: string;
  reloadBtn: string;
  reloadedCount: (n: number) => string;
  preparing: string;
  autoSync: string;
  chooseFolder: string;
  updates: string;
  automaticUpdates: string;
  currentVersion: string;
  checking: string;
  versionAvailable: (v: string) => string;
  unableToCheck: string;
  upToDate: string;
  notCheckedYet: string;
  channel: string;
  official: string;
  lastChecked: string;
  checkForUpdates: string;
  privacyAndPermissions: string;
  permissions: string;
  quitApp: string;
  remoteDevices: string;
  sshHosts: string;
  sshHostsDesc: string;
  noSshHosts: string;
  autoSyncDesc: string;
  noAutoSyncDevices: string;
  testConnection: string;
  testing: string;
  testPassed: string;
  testFailed: string;
  testAll: string;
  devicesEnabled: (n: number) => string;
}

const EN: Messages = {
  all: "All",
  auto: "Auto",
  off: "Off",
  none: "None",
  retry: "Retry",
  cancel: "Cancel",
  install: "Install",
  download: "Download",
  skip: "Skip",
  dismiss: "Dismiss",
  failed: "Failed",
  loadingData: "Loading data...",
  settings: "Settings",
  calendar: "Calendar",
  devices: "Devices",
  models: "Models",
  projects: "Projects",
  noData: "No data",
  total: "Total",
  cached: "cached · ",
  copy: "Copy",
  copied: "Copied",
  manage: "Manage",

  periodUsage: "Usage",
  periodToday: "Today",
  periodWtd: "WTD",
  periodMtd: "MTD",
  periodYtd: "YTD",
  periodLast24h: "Last 24h",
  periodLast7d: "Last 7d",
  periodLastMonth: "Last month",
  periodLastYear: "Last year",
  periodDayShort: "Day",
  periodWeekShort: "Week",
  periodMonthShort: "Mo",

  prevPeriod: "Previous period",
  returnToCurrent: "Return to current period",
  nextPeriod: "Next period",

  usageWarning: "Usage warning",
  refreshFailed: "Refresh failed",
  statuslineNeedsAttention: "Statusline needs attention",
  statuslineReinstallHint: "Reinstall the statusline to restore live updates.",
  reinstalling: "Reinstalling…",
  reinstallStatusline: "Reinstall statusline",
  rateLimitsOffTitle: "Live rate limits are off",
  rateLimitsOffBody:
    "Turn this on to see live rate-limit percentages. TokenMonitor asks Claude Code for them locally — no prompt, no extra API call.",
  enableRateLimits: "Enable rate limits",
  rateLimitsUnavailable: "Rate limits unavailable",
  rateLimitsLoadError: "Unable to load rate limit data right now.",
  emptyToday: "Clean slate today",
  emptyWeek: "Nothing this week yet",
  emptyMonth: "Nothing this month yet",
  emptyGeneric: "No usage yet",
  emptyQuietDay: "A quiet day",
  emptyPeriod: "No usage data for this period",
  providerNotInstalled: (name) => `${name} not installed`,
  installClaudeHint: "Install Claude Code CLI to start tracking usage.",
  installCodexHint: "Install Codex CLI to start tracking usage.",
  installCursorHint: "Install Cursor IDE to start tracking usage.",
  installGenericHint: "Install the provider to start tracking usage.",
  noUsageDataFound: "No usage data found",
  setupScreenText: "Use Claude Code or Codex CLI to start tracking your token usage.",

  cost: "Cost",
  overBudget: "Over budget",
  tokens: "Tokens",
  tokIn: "in",
  tokOut: "out",
  tokCache: "cache",
  filesUnit: (n) => `${n} files`,
  fileEdits: "File edits",
  fileEditsNote: "Share of lines added + removed",
  fileEditsTitle:
    "Observed file edits grouped by file type. Other includes data and unrecognized files. Session purpose and token use are not inferred from edits.",
  compCode: "code",
  compDocs: "docs",
  compConfig: "config",
  compOther: "other",
  editScope: (e, t, s) => `from ${e} of ${t} sessions · ${s} of cost`,

  chartTitle: (byTokens, seg) => `${byTokens ? "Tokens" : "Cost"} by ${seg}`,
  hideTotalLine: "Hide the total line",
  showTotalLine: "Show the total line",
  showCost: "Show cost",
  showTokens: "Show tokens",
  byModel: "By model",
  byDevice: "By device",
  byProject: "By project",
  showBarChart: "Show bar chart",
  showLineChart: "Show line chart",
  showPieChart: "Show pie chart",

  recommended: "Recommended",
  onPace: "on pace",
  pctUnder: (abs) => `${abs}% under`,
  pctOver: (abs) => `${abs}% over`,
  limitIn: (dur) => `limit in ~${dur}`,
  rateLimited: "Rate-limited",
  noCurrentUsage: "No current usage",
  noRateLimitData: "No rate limit data",
  signIn: "Sign in",
  signInToClaude: "Sign in to Claude Code",
  waitingForBrowser: "Waiting for browser…",
  extraUsage: "Extra Usage",
  onDemand: "On-demand",
  onDemandLimit: "On-demand spend limit",
  monthlyOveruseBudget: "Monthly overuse budget",
  resets: "Resets",
  availableCount: (n) => `${n} available`,
  nextIn: (label) => `· next in ${label}`,
  unlimitedCredits: "Unlimited credits",
  creditsAvailable: "Credits available",
  noCredits: "No credits",
  creditsSuffix: "credits",
  includedInPlan: "Included in the plan",
  estimatedFromSpend: "Estimated from tracked spend",

  breakdown: "Breakdown",
  agents: "Agents",
  mainAgent: "Main",
  subagents: "Subagents",
  noProject: "No project",
  untitled: "Untitled",
  subagentsPct: (pct) => `${pct}% subagents`,
  moreSmallerSessions: (n) => `+${n} smaller sessions`,
  moreProjects: (n) => `+${n} more projects`,
  thisDevice: "This device",
  moreCount: (n) => `+${n} more →`,

  monthlyUsage: "MONTHLY USAGE",
  remainingSuffix: "remaining",
  mixedUsageSources: "Mixed usage sources",
  legacyUsageCalc: "Using legacy usage calculation",
  weekdayHeaders: ["M", "T", "W", "T", "F", "S", "S"],
  formatMonthTitle: (year, month) => {
    const names = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December",
    ];
    return `${names[month - 1] ?? ""} ${year}`;
  },

  loadingDevices: "Loading devices…",
  failedToLoadDevices: "Failed to load devices",
  failedToLoadData: "Failed to load data",
  noDeviceData: "No device data",
  configureSshHint: "Configure SSH hosts in Settings to see remote device costs.",
  syncAll: "Sync All",
  syncing: "Syncing…",
  syncedPrefix: "Synced ",

  updateFailed: "Update failed",
  installingVersion: (v) => `Installing v${v}`,
  updateAvailable: (v) => `Update v${v} available`,

  appearance: "Appearance",
  language: "Language",
  langAuto: "Auto",
  langZh: "中文",
  langEn: "EN",
  theme: "Theme",
  themeLight: "Light",
  themeDark: "Dark",
  themeSystem: "System",
  displaySize: "Display Size",
  brandTheming: "Brand Theming",
  glassEffect: "Glass Effect",

  display: "Display",
  defaultProvider: "Default Provider",
  defaultPeriod: "Default Period",
  periodMode: "Period Mode",
  periodModeToDate: "To date",
  periodModeRolling: "Rolling",
  dailyPlan: "Daily Plan",
  dailyCap: "Daily Cap",
  currency: "Currency",
  costAlert: "Cost Alert",
  visibility: "Visibility",
  headerTabs: "Header Tabs",
  ofCount: (a, b) => `${a} of ${b}`,
  enableAtLeastOneTab: "Enable at least one tab to see the preview.",
  hiddenCount: (n) => `${n} hidden`,
  modelsLoadFailed: "Couldn't load models. Collapse and expand to retry.",
  noModelsDiscovered: "No models discovered yet",
  statusDisplays: "Status Displays",
  menuBar: "Menu Bar",
  floatingBall: "Floating Ball",
  bars: "Bars",
  menuBarBars: "Menu Bar Bars",
  floatingBallBars: "Floating Ball Bars",
  showPercentages: "Show Percentages",
  format: "Format",
  showCostOption: "Show Cost",
  precision: "Precision",
  integrations: "Integrations",
  notConnected: "Not connected",
  officialApiKey: "Official API Key",
  connected: "Connected",
  disconnect: "Disconnect",
  cursorKeyHint: "Preferred path. Create an Admin API key in Cursor Dashboard settings, then paste it here.",
  cursorFindKeyBtn: "Open Cursor Dashboard to get API key",
  cursorDashboardHint: "In Cursor Dashboard, open Settings → Advanced → Admin API Keys.",
  headlessClaudeCode: "Headless Claude Code",
  codexResetWatch: "Codex Reset Watch",
  codexResetWatchHint:
    "Uses codex-reset.com's 24h/48h reset forecast to adjust Codex daily recommendations. Community estimates, not announcements; no usage or account data is sent.",
  system: "System",
  launchAtLogin: "Launch at Login",
  showDockIcon: "Show Dock Icon",
  refresh: "Refresh",
  debugLogging: "Debug Logging",
  cache: "Cache",
  importBtn: "Import",
  exportBtn: "Export",
  clearBtn: "Clear",
  clearedDone: "Cleared ✓",
  reloadBtn: "Reload",
  reloadedCount: (n) => `Reloaded ${n}`,
  preparing: "Preparing...",
  autoSync: "Auto Sync",
  chooseFolder: "Choose Folder…",
  updates: "Updates",
  automaticUpdates: "Automatic Updates",
  currentVersion: "Current Version",
  checking: "Checking…",
  versionAvailable: (v) => `v${v} available`,
  unableToCheck: "Unable to check",
  upToDate: "Up to date",
  notCheckedYet: "Not checked yet",
  channel: "Channel",
  official: "Official",
  lastChecked: "Last Checked",
  checkForUpdates: "Check for updates",
  privacyAndPermissions: "Privacy & Permissions",
  permissions: "Permissions",
  quitApp: "Quit TokenMonitor",
  remoteDevices: "Remote Devices",
  sshHosts: "SSH Hosts",
  sshHostsDesc: "Sync selected hosts and include their usage.",
  noSshHosts: "No hosts found in ~/.ssh/config",
  autoSyncDesc: "Include synced devices in your usage.",
  noAutoSyncDevices: "No Auto Sync devices found",
  testConnection: "Test connection",
  testing: "Testing…",
  testPassed: "Test passed",
  testFailed: "Test failed",
  testAll: "Test All",
  devicesEnabled: (n) => `${n} ${n === 1 ? "device" : "devices"} enabled`,
};

const ZH: Messages = {
  all: "全部",
  auto: "自动",
  off: "关闭",
  none: "无上限",
  retry: "重试",
  cancel: "取消",
  install: "安装",
  download: "下载",
  skip: "跳过",
  dismiss: "关闭",
  failed: "失败",
  loadingData: "正在加载数据…",
  settings: "设置",
  calendar: "日历",
  devices: "设备",
  models: "模型",
  projects: "项目",
  noData: "暂无数据",
  total: "总计",
  cached: "缓存 · ",
  copy: "复制",
  copied: "已复制",
  manage: "管理",

  periodUsage: "限额",
  periodToday: "今日",
  periodWtd: "本周",
  periodMtd: "本月",
  periodYtd: "本年",
  periodLast24h: "近24小时",
  periodLast7d: "近7天",
  periodLastMonth: "近1月",
  periodLastYear: "近1年",
  periodDayShort: "日",
  periodWeekShort: "周",
  periodMonthShort: "月",

  prevPeriod: "上一周期",
  returnToCurrent: "回到当前周期",
  nextPeriod: "下一周期",

  usageWarning: "用量提示",
  refreshFailed: "刷新失败",
  statuslineNeedsAttention: "状态栏脚本需要修复",
  statuslineReinstallHint: "重新安装状态栏脚本以恢复实时限额更新。",
  reinstalling: "正在重装…",
  reinstallStatusline: "重新安装状态栏",
  rateLimitsOffTitle: "实时限额监控已关闭",
  rateLimitsOffBody:
    "开启后可查看实时限额百分比。TokenMonitor 仅在本地读取 Claude Code 限额信息，不发送提示词，不产生额外 API 调用。",
  enableRateLimits: "开启实时限额",
  rateLimitsUnavailable: "暂无法获取限额",
  rateLimitsLoadError: "当前无法加载限额数据。",
  emptyToday: "今日暂无用量",
  emptyWeek: "本周暂无用量",
  emptyMonth: "本月暂无用量",
  emptyGeneric: "暂无用量",
  emptyQuietDay: "这一天没有使用记录",
  emptyPeriod: "该周期暂无用量数据",
  providerNotInstalled: (name) => `未检测到 ${name}`,
  installClaudeHint: "安装 Claude Code CLI 后即可开始统计用量。",
  installCodexHint: "安装 Codex CLI 后即可开始统计用量。",
  installCursorHint: "安装 Cursor IDE 后即可开始统计用量。",
  installGenericHint: "安装对应工具后即可开始统计用量。",
  noUsageDataFound: "未发现用量数据",
  setupScreenText: "使用 Claude Code、Codex CLI 或 Antigravity 后即可自动记录 Token 用量。",

  cost: "折算花销",
  overBudget: "已超预算",
  tokens: "Token 总量",
  tokIn: "输入",
  tokOut: "输出",
  tokCache: "缓存",
  filesUnit: (n) => `${n} 个文件`,
  fileEdits: "文件改动",
  fileEditsNote: "增删代码行数占比",
  fileEditsTitle: "按文件类型汇总观测到的文件改动。其他包含数据文件与未识别类型。",
  compCode: "代码",
  compDocs: "文档",
  compConfig: "配置",
  compOther: "其他",
  editScope: (e, t, s) => `来自 ${e}/${t} 个会话 · 占花销 ${s}`,

  chartTitle: (byTokens, seg) => {
    const segLabel = seg === "device" ? "设备" : seg === "project" ? "项目" : "模型";
    return `按${segLabel}统计${byTokens ? "Token" : "花销"}`;
  },
  hideTotalLine: "隐藏总计折线",
  showTotalLine: "显示总计折线",
  showCost: "按花销显示",
  showTokens: "按 Token 显示",
  byModel: "按模型分组",
  byDevice: "按设备分组",
  byProject: "按项目分组",
  showBarChart: "柱状图",
  showLineChart: "折线图",
  showPieChart: "环形图",

  recommended: "今日建议",
  onPace: "进度正常",
  pctUnder: (abs) => `低于进度 ${abs}%`,
  pctOver: (abs) => `超出进度 ${abs}%`,
  limitIn: (dur) => `预计 ${dur} 后触顶`,
  rateLimited: "已触发限流",
  noCurrentUsage: "当前无活跃用量",
  noRateLimitData: "暂无限额数据",
  signIn: "登录",
  signInToClaude: "登录 Claude Code",
  waitingForBrowser: "等待浏览器登录…",
  extraUsage: "额外用量",
  onDemand: "按量计费",
  onDemandLimit: "按量支出上限",
  monthlyOveruseBudget: "月度超额预算",
  resets: "重置时间线",
  availableCount: (n) => `可用 ${n} 次`,
  nextIn: (label) => `· 下次 ${label} 后`,
  unlimitedCredits: "无限额度",
  creditsAvailable: "有可用额度",
  noCredits: "无可用额度",
  creditsSuffix: "点数",
  includedInPlan: "包含在订阅方案内",
  estimatedFromSpend: "根据已记录消耗估算",

  breakdown: "用量明细",
  agents: "代理分类",
  mainAgent: "主代理",
  subagents: "子代理",
  noProject: "未归属项目",
  untitled: "未命名会话",
  subagentsPct: (pct) => `子代理占 ${pct}%`,
  moreSmallerSessions: (n) => `其余 ${n} 个较小会话`,
  moreProjects: (n) => `其余 ${n} 个项目`,
  thisDevice: "本机",
  moreCount: (n) => `查看全部（+${n}）→`,

  monthlyUsage: "本月总消耗",
  remainingSuffix: "剩余",
  mixedUsageSources: "混合统计来源",
  legacyUsageCalc: "使用旧版统计方式",
  weekdayHeaders: ["一", "二", "三", "四", "五", "六", "日"],
  formatMonthTitle: (year, month) => `${year}年${month}月`,

  loadingDevices: "正在加载设备…",
  failedToLoadDevices: "加载设备列表失败",
  failedToLoadData: "加载数据失败",
  noDeviceData: "暂无远程设备数据",
  configureSshHint: "在设置中配置 SSH 主机即可汇总远程设备用量。",
  syncAll: "全部同步",
  syncing: "同步中…",
  syncedPrefix: "已同步 ",

  updateFailed: "更新失败",
  installingVersion: (v) => `正在安装 v${v}`,
  updateAvailable: (v) => `发现新版本 v${v}`,

  appearance: "外观",
  language: "界面语言",
  langAuto: "跟随系统",
  langZh: "中文",
  langEn: "EN",
  theme: "主题",
  themeLight: "浅色",
  themeDark: "深色",
  themeSystem: "跟随系统",
  displaySize: "界面缩放",
  brandTheming: "品牌配色",
  glassEffect: "毛玻璃效果",

  display: "显示",
  defaultProvider: "默认平台",
  defaultPeriod: "默认周期",
  periodMode: "周期模式",
  periodModeToDate: "自然周期",
  periodModeRolling: "滚动窗口",
  dailyPlan: "每日配额计划",
  dailyCap: "单日占比上限",
  currency: "计价货币",
  costAlert: "花销告警",
  visibility: "显示项管理",
  headerTabs: "顶部平台标签",
  ofCount: (a, b) => `已开 ${a}/${b}`,
  enableAtLeastOneTab: "请至少启用一个平台标签以查看预览。",
  hiddenCount: (n) => `已隐藏 ${n} 个`,
  modelsLoadFailed: "加载模型列表失败，请折叠后重新展开重试。",
  noModelsDiscovered: "暂未发现模型使用记录",
  statusDisplays: "状态栏与悬浮球",
  menuBar: "托盘栏",
  floatingBall: "桌面悬浮球",
  bars: "进度条",
  menuBarBars: "托盘进度条",
  floatingBallBars: "悬浮球进度条",
  showPercentages: "显示百分比",
  format: "显示格式",
  showCostOption: "显示花销",
  precision: "小数精度",
  integrations: "平台集成",
  notConnected: "未连接",
  officialApiKey: "官方 API 密钥",
  connected: "已连接",
  disconnect: "断开连接",
  cursorKeyHint: "推荐方式：在 Cursor 控制台创建 Admin API 密钥并粘贴到此处。",
  cursorFindKeyBtn: "打开 Cursor 控制台获取密钥",
  cursorDashboardHint: "在 Cursor 控制台进入 Settings → Advanced → Admin API Keys。",
  headlessClaudeCode: "无头模式 Claude Code",
  codexResetWatch: "Codex 重置预测",
  codexResetWatchHint:
    "参考 codex-reset.com 的 24h/48h 重置概率调整 Codex 每日建议用量（社区估算，不会上传任何用量或账号数据）。",
  system: "系统",
  launchAtLogin: "开机自启动",
  showDockIcon: "显示程序坞图标",
  refresh: "刷新频率",
  debugLogging: "调试日志",
  cache: "缓存与导入导出",
  importBtn: "导入",
  exportBtn: "导出",
  clearBtn: "清空",
  clearedDone: "已清空 ✓",
  reloadBtn: "重载",
  reloadedCount: (n) => `已重载 ${n}`,
  preparing: "准备中…",
  autoSync: "自动同步目录",
  chooseFolder: "选择文件夹…",
  updates: "版本更新",
  automaticUpdates: "自动检查更新",
  currentVersion: "当前版本",
  checking: "检查中…",
  versionAvailable: (v) => `可更新至 v${v}`,
  unableToCheck: "检查失败",
  upToDate: "已是最新",
  notCheckedYet: "尚未检查",
  channel: "更新通道",
  official: "官方主线",
  lastChecked: "上次检查",
  checkForUpdates: "立即检查更新",
  privacyAndPermissions: "隐私与权限",
  permissions: "权限明细",
  quitApp: "退出 TokenMonitor",
  remoteDevices: "远程设备",
  sshHosts: "SSH 主机",
  sshHostsDesc: "同步所选远程主机并将其用量纳入统计。",
  noSshHosts: "~/.ssh/config 中未发现主机",
  autoSyncDesc: "将自动同步的设备纳入统计。",
  noAutoSyncDevices: "未发现自动同步设备",
  testConnection: "测试连接",
  testing: "测试中…",
  testPassed: "连接成功",
  testFailed: "连接失败",
  testAll: "全部测试",
  devicesEnabled: (n) => `已启用 ${n} 台设备`,
};

export const tr = derived<typeof locale, Messages>(locale, ($loc) => ($loc === "zh" ? ZH : EN));

export function localizePeriodTab(period: UsagePeriod, rolling: boolean, m: Messages): string {
  switch (period) {
    case "5h":
      return m.periodUsage;
    case "day":
      return rolling ? m.periodLast24h : m.periodToday;
    case "week":
      return rolling ? m.periodLast7d : m.periodWtd;
    case "month":
      return rolling ? m.periodLastMonth : m.periodMtd;
    case "year":
      return rolling ? m.periodLastYear : m.periodYtd;
  }
}

export function localizeHeaderLabel(provider: string, rawLabel: string, m: Messages): string {
  if (provider === "all" && rawLabel === "All") return m.all;
  return rawLabel;
}

export function localizeTimeAgo(raw: string, loc: Locale): string {
  if (loc !== "zh") return raw;
  if (raw === "just now") return "刚刚";
  if (raw === "never") return "从未";
  const m = raw.match(/^(\d+)([smhd]) ago$/);
  if (!m) return raw;
  const units: Record<string, string> = { s: "秒前", m: "分钟前", h: "小时前", d: "天前" };
  return `${m[1]}${units[m[2]] ?? m[2]}`;
}

export function localizeDuration(raw: string, loc: Locale): string {
  if (loc !== "zh" || !raw) return raw;
  return raw
    .replace(/(\d+)w/g, "$1周")
    .replace(/(\d+)d/g, "$1天")
    .replace(/(\d+)h/g, "$1小时")
    .replace(/(\d+)m/g, "$1分钟")
    .replace(/\s+/g, "");
}

export function localizeResetLabel(raw: string, loc: Locale): string {
  if (loc !== "zh" || !raw) return raw;
  if (raw === "Resetting...") return "正在重置…";
  const resetsIn = raw.match(/^Resets in (.+)$/);
  if (resetsIn) return `${localizeDuration(resetsIn[1], loc)}后重置`;
  return raw;
}

export function localizeWindowLabel(raw: string, loc: Locale): string {
  if (loc !== "zh") return raw;
  const map: Record<string, string> = {
    "5-hour": "5小时窗口",
    "5h": "5小时窗口",
    "Session": "当前会话（5小时）",
    "Session (5h)": "5小时会话",
    "Current session": "当前会话",
    "Weekly": "每周限额",
    "7-day": "7天限额",
    "All models": "全部模型",
    "Weekly (All models)": "每周限额（全部模型）",
    "Sonnet only": "仅 Sonnet",
    "Opus only": "仅 Opus",
    "Monthly": "月度限额",
    "Primary": "主限额",
    "Secondary": "次限额",
  };
  return map[raw] ?? raw;
}

const MONTH_NAME_TO_NUM: Record<string, number> = {
  jan: 1, january: 1,
  feb: 2, february: 2,
  mar: 3, march: 3,
  apr: 4, april: 4,
  may: 5,
  jun: 6, june: 6,
  jul: 7, july: 7,
  aug: 8, august: 8,
  sep: 9, sept: 9, september: 9,
  oct: 10, october: 10,
  nov: 11, november: 11,
  dec: 12, december: 12,
};

const MONTH_RE =
  "(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)";
const RANGE_SEP_RE = "(?:\\s*(?:\\u2013|\\u2014|-|to)\\s*)";
const RE_FULL_RANGE = new RegExp(
  `^${MONTH_RE}\\s+(\\d{1,2}),\\s*(\\d{4})${RANGE_SEP_RE}${MONTH_RE}\\s+(\\d{1,2}),\\s*(\\d{4})$`,
  "i",
);
const RE_CROSS_MONTH_RANGE = new RegExp(
  `^${MONTH_RE}\\s+(\\d{1,2})${RANGE_SEP_RE}${MONTH_RE}\\s+(\\d{1,2}),\\s*(\\d{4})$`,
  "i",
);
const RE_SAME_MONTH_RANGE = new RegExp(
  `^${MONTH_RE}\\s+(\\d{1,2})${RANGE_SEP_RE}(\\d{1,2}),\\s*(\\d{4})$`,
  "i",
);
const RE_SINGLE_DAY = new RegExp(`^${MONTH_RE}\\s+(\\d{1,2}),\\s*(\\d{4})$`, "i");
const RE_SINGLE_MONTH = new RegExp(`^${MONTH_RE}\\s+(\\d{4})$`, "i");

export function localizePeriodLabel(raw: string, loc: Locale): string {
  if (loc !== "zh" || !raw) return raw;
  const s = raw.trim();

  const fullRange = s.match(RE_FULL_RANGE);
  if (fullRange) {
    const [, m1, d1, y1, m2, d2, y2] = fullRange;
    const mn1 = MONTH_NAME_TO_NUM[m1.toLowerCase()];
    const mn2 = MONTH_NAME_TO_NUM[m2.toLowerCase()];
    const day1 = Number(d1);
    const day2 = Number(d2);
    if (y1 !== y2) return `${y1}年${mn1}月${day1}日 – ${y2}年${mn2}月${day2}日`;
    if (mn1 !== mn2) return `${y1}年${mn1}月${day1}日 – ${mn2}月${day2}日`;
    return day1 === day2 ? `${y1}年${mn1}月${day1}日` : `${y1}年${mn1}月${day1}日 – ${day2}日`;
  }

  const crossMonth = s.match(RE_CROSS_MONTH_RANGE);
  if (crossMonth) {
    const [, m1, d1, m2, d2, y] = crossMonth;
    const mn1 = MONTH_NAME_TO_NUM[m1.toLowerCase()];
    const mn2 = MONTH_NAME_TO_NUM[m2.toLowerCase()];
    return `${y}年${mn1}月${Number(d1)}日 – ${mn2}月${Number(d2)}日`;
  }

  const sameMonth = s.match(RE_SAME_MONTH_RANGE);
  if (sameMonth) {
    const [, m, d1, d2, y] = sameMonth;
    const mn = MONTH_NAME_TO_NUM[m.toLowerCase()];
    const day1 = Number(d1);
    const day2 = Number(d2);
    return day1 === day2 ? `${y}年${mn}月${day1}日` : `${y}年${mn}月${day1}日 – ${day2}日`;
  }

  const singleDay = s.match(RE_SINGLE_DAY);
  if (singleDay) {
    const [, m, d, y] = singleDay;
    return `${y}年${MONTH_NAME_TO_NUM[m.toLowerCase()]}月${Number(d)}日`;
  }

  const singleMonth = s.match(RE_SINGLE_MONTH);
  if (singleMonth) {
    const [, m, y] = singleMonth;
    return `${y}年${MONTH_NAME_TO_NUM[m.toLowerCase()]}月`;
  }

  if (/^\d{4}$/.test(s)) {
    return `${s}年`;
  }

  return raw;
}
