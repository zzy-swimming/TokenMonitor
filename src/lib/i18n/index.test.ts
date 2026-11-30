import { describe, expect, it } from "vitest";
import { get } from "svelte/store";
import {
  detectSystemLocale,
  localizeDuration,
  localizeHeaderLabel,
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
});
