import { describe, expect, it } from "vitest";
import { getBudgetAlerts, type BudgetStatusItem } from "../lib/finance";

describe("getBudgetAlerts", () => {
  it("không trả về cảnh báo khi mức chi tiêu dưới 80%", () => {
    const items: BudgetStatusItem[] = [
      {
        id: "b1",
        category: "FOOD",
        limit: 3_000_000,
        spent: 2_370_000,
        percent: 79,
      },
      {
        id: "b2",
        category: "TRANSPORT",
        limit: 1_000_000,
        spent: 0,
        percent: 0,
      },
    ];

    expect(getBudgetAlerts(items)).toEqual([]);
  });

  it("trả về đúng 1 cảnh báo mốc 80% khi chi tiêu đạt từ 80% đến dưới 100%", () => {
    const items: BudgetStatusItem[] = [
      {
        id: "b1",
        category: "FOOD",
        limit: 3_000_000,
        spent: 2_400_000,
        percent: 80,
      },
      {
        id: "b2",
        category: "TRANSPORT",
        limit: 1_000_000,
        spent: 950_000,
        percent: 95,
      },
    ];

    const alerts = getBudgetAlerts(items);

    expect(alerts).toHaveLength(2);
    expect(alerts[0]).toEqual({
      category: "FOOD",
      threshold: 80,
      spent: 2_400_000,
      limit: 3_000_000,
      percent: 80,
    });
    expect(alerts[1].threshold).toBe(80);
  });

  it("trả về cả hai cảnh báo mốc 80% và 100% khi chi tiêu chạm hoặc vượt 100%", () => {
    const items: BudgetStatusItem[] = [
      {
        id: "b1",
        category: "OTHER",
        limit: 2_000_000,
        spent: 2_500_000,
        percent: 125,
      },
    ];

    const alerts = getBudgetAlerts(items);

    expect(alerts).toHaveLength(2);
    expect(alerts.map((a) => a.threshold)).toEqual([80, 100]);
    expect(alerts[1]).toEqual({
      category: "OTHER",
      threshold: 100,
      spent: 2_500_000,
      limit: 2_000_000,
      percent: 125,
    });
  });

  it("bỏ qua các danh mục có hạn mức bằng 0 hoặc âm", () => {
    const items: BudgetStatusItem[] = [
      {
        id: "b1",
        category: "FOOD",
        limit: 0,
        spent: 500_000,
        percent: 100,
      },
    ];

    expect(getBudgetAlerts(items)).toEqual([]);
  });
});