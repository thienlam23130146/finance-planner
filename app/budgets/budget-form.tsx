"use client";

import { useActionState } from "react";
import { upsertBudget } from "./actions";
import type { BudgetFormState } from "@/lib/validation";

const initialState: BudgetFormState = {};

export function BudgetForm() {
  const [state, action, isPending] = useActionState(upsertBudget, initialState);

  return (
    <form action={action} className="grid gap-3">
      <div>
        <label
          htmlFor="category"
          className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400"
        >
          Danh mục chi tiêu
        </label>
        <select
          id="category"
          name="category"
          defaultValue="FOOD"
          className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
        >
          <option value="FOOD">Ăn uống</option>
          <option value="TRANSPORT">Di chuyển</option>
          <option value="OTHER">Khác</option>
          <option value="SALARY">Lương</option>
        </select>
      </div>

      <div>
        <label
          htmlFor="limit"
          className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400"
        >
          Hạn mức mỗi tháng (VNĐ)
        </label>
        <input
          id="limit"
          name="limit"
          type="number"
          min={1000}
          step={1000}
          placeholder="Ví dụ: 3000000"
          required
          className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
        />
      </div>

      {state.error && (
        <p
          role="alert"
          className="rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400"
        >
          {state.error}
        </p>
      )}

      {state.success && (
        <p className="rounded-lg bg-emerald-500/10 px-3 py-2 text-xs text-emerald-600 dark:text-emerald-400">
          Đã lưu hạn mức ngân sách.
        </p>
      )}

      <button
        disabled={isPending}
        className="mt-1 rounded-lg bg-emerald-500 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-50"
      >
        {isPending ? "Đang lưu..." : "Lưu hạn mức"}
      </button>
    </form>
  );
}