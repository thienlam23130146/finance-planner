"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { Category } from "@/generated/prisma/enums";
import {
  formatVND,
  getBudgetAlerts,
  type BudgetStatusItem,
} from "@/lib/finance";

const CATEGORY_LABEL: Record<Category, string> = {
  FOOD: "Ăn uống",
  TRANSPORT: "Di chuyển",
  SALARY: "Lương",
  OTHER: "Khác",
};

export function BudgetNotifier({
  items,
  monthKey,
}: {
  items: BudgetStatusItem[];
  monthKey: string; 
}) {
  useEffect(() => {
    const alerts = getBudgetAlerts(items);

    for (const alert of alerts) {
      const storageKey = `budget-alert:${monthKey}:${alert.category}:${alert.threshold}`;
      if (localStorage.getItem(storageKey)) continue;

      localStorage.setItem(storageKey, "1");
      const label = CATEGORY_LABEL[alert.category];

      if (alert.threshold === 100) {
        toast.error(
          `Vượt 100% ngân sách ${label}: đã chi ${formatVND(alert.spent)} / ${formatVND(alert.limit)} (${alert.percent}%)`,
        );
      } else {
        toast.warning(
          `Cảnh báo 80% ngân sách ${label}: đã chi ${formatVND(alert.spent)} / ${formatVND(alert.limit)} (${alert.percent}%)`,
        );
      }
    }
  }, [items, monthKey]);

  return null;
}