import type { Filters } from "@/lib/validation";
import type { TransactionType, Category} from "@/generated/prisma/enums";

const vnd = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
});

export function formatVND(amount: number) {
  return vnd.format(amount);
}

export function startOfMonth(d = new Date()) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

// Hàm thuần: trả về { gte, lt } cho where.date
export function getDateRange(
  range: Filters["range"],
  now = new Date(),
) {
  if (range === "all") return undefined;
  const back = range === "last-month" ? 1 : 0;
  const y = now.getFullYear();
  const m = now.getMonth() - back; // 0 - 1 → tháng 12
  return {
    gte: new Date(y, m, 1), // ngày 1 của tháng
    lt: new Date(y, m + 1, 1), // ngày 1 tháng sau
  };
}

// Hàm thuần: không đọc DB, không gọi mạng
export function wishlistProgress(
  balance: number, cost: number,
): number {
  if (cost <= 0) return 100;
  const percent =
    Math.floor((balance / cost) * 100);
  return Math.min(100, Math.max(0, percent));
}

export const MILESTONES = [50, 75, 100] as const;

export function crossedMilestones(
  prev: number, next: number,
): number[] {
  return MILESTONES.filter(
    (m) => prev < m && next >= m);
}

export type MonthlySummary = {
  monthKey: string; // Ví dụ: "2026-11"
  label: string;    // Ví dụ: "T11/26"
  income: number;
  expense: number;
  trend: number;    // Bằng expense, tách key riêng cho đường xu hướng
};

export function summarizeLastMonths(
  transactions: Array<{
    date: Date;
    type: TransactionType;
    amount: number;
  }>,
  monthsCount = 6,
  now = new Date(),
): MonthlySummary[] {
  const buckets = new Map<string, MonthlySummary>();

  for (let i = monthsCount - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const shortYear = String(d.getFullYear()).slice(-2);
    buckets.set(key, {
      monthKey: key,
      label: `T${d.getMonth() + 1}/${shortYear}`,
      income: 0,
      expense: 0,
      trend: 0,
    });
  }

  for (const t of transactions) {
    const d = new Date(t.date);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const bucket = buckets.get(key);
    if (!bucket) continue;

    if (t.type === "INCOME") {
      bucket.income += t.amount;
    } else {
      bucket.expense += t.amount;
      bucket.trend = bucket.expense;
    }
  }

  return Array.from(buckets.values());
}

export const BUDGET_THRESHOLDS = [80, 100] as const;

export type BudgetStatusItem = {
  id: string;
  category: Category;
  limit: number;
  spent: number;
  percent: number;
};

export type BudgetAlert = {
  category: Category;
  threshold: 80 | 100;
  spent: number;
  limit: number;
  percent: number;
};

export function getBudgetAlerts(items: BudgetStatusItem[]): BudgetAlert[] {
  const alerts: BudgetAlert[] = [];

  for (const item of items) {
    if (item.limit <= 0) continue;
    for (const threshold of BUDGET_THRESHOLDS) {
      if (item.percent >= threshold) {
        alerts.push({
          category: item.category,
          threshold,
          spent: item.spent,
          limit: item.limit,
          percent: item.percent,
        });
      }
    }
  }

  return alerts;
}