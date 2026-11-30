import { describe, expect, it } from "vitest";
import { get } from "svelte/store";
import {
  detectSystemLocale,
  localizeDuration,
  localizeHeaderLabel,
  localizePeriodLabel,
  localizePeriodTab,
  localizeResetLabel,
  localizeTimeAgo,
  localizeWindowLabel,
  resolveLocale,
  setLanguage,
  tr,
} from "./index.js";

describe("i18n locale resolution and helpers", () => {
  it("detects zh for Simplified/Traditional Chinese system locales and en otherwise", () => {
    expect(detectSystemLocale("zh-CN")).toBe("zh");
    expect(detectSystemLocale("zh-TW")).toBe("zh");
    expect(detectSystemLocale("zh")).toBe("zh");
    expect(detectSystemLocale("en-US")).toBe("en");
    expect(detectSystemLocale("ja-JP")).toBe("en");
    expect(detectSystemLocale(null)).toBe("en");
  });

  it("resolves explicit overrides and auto fallback", () => {
    expect(resolveLocale("zh", "en-US")).toBe("zh");
    expect(resolveLocale("en", "zh-CN")).toBe("en");
    expect(resolveLocale("auto", "zh-CN")).toBe("zh");
    expect(resolveLocale("auto", "en-US")).toBe("en");
  });

  it("switches reactive tr store between Chinese and English", () => {
    setLanguage("zh");
    expect(get(tr).settings).toBe("设置");
    expect(get(tr).appearance).toBe("外观");
    expect(localizePeriodTab("day", false, get(tr))).toBe("今日");
    expect(localizeHeaderLabel("all", "All", get(tr))).toBe("全部");
    expect(localizeHeaderLabel("claude", "Claude", get(tr))).toBe("Claude");

    setLanguage("en");
    expect(get(tr).settings).toBe("Settings");
    expect(localizePeriodTab("day", false, get(tr))).toBe("Today");
    expect(localizeHeaderLabel("all", "All", get(tr))).toBe("All");

    setLanguage("auto");
  });

  it("localizes relative time, durations, reset countdowns, and window labels in zh", () => {
    expect(localizeTimeAgo("just now", "zh")).toBe("刚刚");
    expect(localizeTimeAgo("5m ago", "zh")).toBe("5分钟前");
    expect(localizeTimeAgo("5m ago", "en")).toBe("5m ago");
    expect(localizeDuration("2h 15m", "zh")).toBe("2小时15分钟");
    expect(localizeResetLabel("Resets in 1d 3h", "zh")).toBe("1天3小时后重置");
    expect(localizeResetLabel("Resetting...", "zh")).toBe("正在重置…");
    expect(localizeWindowLabel("Weekly", "zh")).toBe("每周限额");
  });

  it("localizes all backend period_label date formats in zh and preserves en", () => {
    expect(localizePeriodLabel("November 30, 2026", "zh")).toBe("2026年11月30日");
    expect(localizePeriodLabel("November 30, 2026", "en")).toBe("November 30, 2026");
    expect(localizePeriodLabel("Jan 1 – Nov 30, 2026", "zh")).toBe("2026年1月1日 – 11月30日");
    expect(localizePeriodLabel("January 1 to November 30, 2026", "zh")).toBe("2026年1月1日 – 11月30日");
    expect(localizePeriodLabel("Nov 1 – 30, 2026", "zh")).toBe("2026年11月1日 – 30日");
    expect(localizePeriodLabel("Nov 30 – 30, 2026", "zh")).toBe("2026年11月30日");
    expect(localizePeriodLabel("Dec 28, 2026 – Jan 3, 2027", "zh")).toBe("2026年12月28日 – 2027年1月3日");
    expect(localizePeriodLabel("Nov 23, 2026 – Nov 30, 2026", "zh")).toBe("2026年11月23日 – 30日");
    expect(localizePeriodLabel("October 2026", "zh")).toBe("2026年10月");
    expect(localizePeriodLabel("2025", "zh")).toBe("2025年");
  });
});
