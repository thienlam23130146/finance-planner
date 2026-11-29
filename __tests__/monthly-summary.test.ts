import { describe, expect, it } from "vitest";
import { summarizeLastMonths } from "@/lib/finance";

describe("summarizeLastMonths", () => {
  const fixedNow = new Date(2026, 10, 15); // Tháng 11/2026 (month index = 10)

  it("tạo đủ số tháng yêu cầu theo thứ tự tăng dần kể cả khi không có giao dịch", () => {
    const result = summarizeLastMonths([], 6, fixedNow);

    expect(result).toHaveLength(6);
    expect(result.map((r) => r.monthKey)).toEqual([
      "2026-06",
      "2026-07",
      "2026-08",
      "2026-09",
      "2026-10",
      "2026-11",
    ]);
    expect(result[0]).toEqual({
      monthKey: "2026-06",
      label: "T6/26",
      income: 0,
      expense: 0,
      trend: 0,
    });
  });

  it("cộng dồn chính xác tổng thu, tổng chi và giá trị đường xu hướng theo từng tháng", () => {
    const transactions = [
      { date: new Date(2026, 9, 5), type: "INCOME" as const, amount: 10_000_000 },
      { date: new Date(2026, 9, 12), type: "EXPENSE" as const, amount: 1_500_000 },
      { date: new Date(2026, 9, 25), type: "EXPENSE" as const, amount: 500_000 },
      { date: new Date(2026, 10, 3), type: "EXPENSE" as const, amount: 3_200_000 },
    ];

    const result = summarizeLastMonths(transactions, 6, fixedNow);
    const oct = result.find((r) => r.monthKey === "2026-10");
    const nov = result.find((r) => r.monthKey === "2026-11");

    expect(oct).toEqual({
      monthKey: "2026-10",
      label: "T10/26",
      income: 10_000_000,
      expense: 2_000_000,
      trend: 2_000_000,
    });
    expect(nov).toEqual({
      monthKey: "2026-11",
      label: "T11/26",
      income: 0,
      expense: 3_200_000,
      trend: 3_200_000,
    });
  });

  it("xử lý đúng trường hợp lùi qua năm trước (ví dụ tháng 2/2026 lùi 6 tháng về tháng 9/2025)", () => {
    const febNow = new Date(2026, 1, 10); // Tháng 2/2026
    const result = summarizeLastMonths([], 6, febNow);

    expect(result.map((r) => r.label)).toEqual([
      "T9/25",
      "T10/25",
      "T11/25",
      "T12/25",
      "T1/26",
      "T2/26",
    ]);
  });

  it("bỏ qua các giao dịch nằm ngoài khung 6 tháng", () => {
    const transactions = [
      { date: new Date(2026, 4, 30), type: "INCOME" as const, amount: 50_000_000 }, // Tháng 5/2026 (ngoài khung)
      { date: new Date(2026, 5, 1), type: "INCOME" as const, amount: 8_000_000 },  // Tháng 6/2026 (trong khung)
    ];

    const result = summarizeLastMonths(transactions, 6, fixedNow);
    const totalIncome = result.reduce((sum, r) => sum + r.income, 0);

    expect(totalIncome).toBe(8_000_000);
  });
});