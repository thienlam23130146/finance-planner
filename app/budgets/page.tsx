import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/dal";
import { formatVND, type BudgetStatusItem } from "@/lib/finance";
import { Category } from "@/generated/prisma/enums";
import { BudgetForm } from "./budget-form";
import { deleteBudget } from "./actions";
import { SignOutButton } from "../transactions/sign-out-button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { BudgetNotifier } from "@/components/ui/budget-notifier";

const CATEGORY_LABEL: Record<Category, string> = {
  FOOD: "Ăn uống",
  TRANSPORT: "Di chuyển",
  SALARY: "Lương",
  OTHER: "Khác",
};

export default async function BudgetsPage() {
  const user = await requireUser();

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfNextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  const [budgets, monthlyExpenses] = await Promise.all([
    prisma.categoryBudget.findMany({
      where: { userId: user.id,
        category: { not: "SALARY" },
       },
      orderBy: { category: "asc" },
    }),
    prisma.transaction.groupBy({
      by: ["category"],
      _sum: { amount: true },
      where: {
        userId: user.id,
        type: "EXPENSE",
        category: { not: "SALARY" },
        date: { gte: startOfMonth, lt: startOfNextMonth },
      },
    }),
  ]);

  const spentMap = new Map<Category, number>();
  for (const row of monthlyExpenses) {
    spentMap.set(row.category, row._sum.amount ?? 0);
  }

  const budgetItems: BudgetStatusItem[] = budgets.map((b) => {
    const spent = spentMap.get(b.category) ?? 0;
    const percent = b.limit > 0 ? Math.round((spent / b.limit) * 100) : 0;
    return {
      id: b.id,
      category: b.category,
      limit: b.limit,
      spent,
      percent,
    };
  });

  const totalLimit = budgetItems.reduce((sum, b) => sum + b.limit, 0);
  const totalSpent = budgetItems.reduce((sum, b) => sum + b.spent, 0);
  const overCount = budgetItems.filter((b) => b.percent >= 80).length;

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-8 text-zinc-900 transition-colors dark:bg-zinc-950 dark:text-zinc-100 sm:px-6 lg:px-8">
      <BudgetNotifier items={budgetItems} monthKey={monthKey} />

      <div className="mx-auto grid w-full max-w-6xl gap-6">
        {/* Header điều hướng */}
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80 dark:shadow-lg">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Ngân sách hàng tháng
            </h1>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Tháng {now.getMonth() + 1}/{now.getFullYear()} · Cảnh báo tự động
              khi đạt 80% và 100%
            </p>
          </div>

          <nav className="flex flex-wrap items-center gap-2">
            <Link
              href="/dashboard"
              className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Tài chính
            </Link>
            <Link
              href="/transactions"
              className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Giao dịch
            </Link>
            <Link
              href="/wishlist"
              className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Danh sách 
            </Link>
            <div className="[&_button]:rounded-lg [&_button]:border [&_button]:border-zinc-300 [&_button]:bg-zinc-50 [&_button]:px-3 [&_button]:py-1.5 [&_button]:text-xs [&_button]:font-medium [&_button]:text-zinc-700 [&_button]:transition hover:[&_button]:border-red-500/40 hover:[&_button]:bg-red-500/10 hover:[&_button]:text-red-600 dark:[&_button]:border-zinc-700 dark:[&_button]:bg-zinc-950 dark:[&_button]:text-zinc-300 dark:hover:[&_button]:text-red-400">
              <SignOutButton />
            </div>
            <ThemeToggle />
          </nav>
        </header>

        {/* Thẻ tóm tắt */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Tổng hạn mức tháng
            </p>
            <p className="mt-2 text-2xl font-bold tabular-nums">
              {formatVND(totalLimit)}
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Đã chi trong các mục có ngân sách
            </p>
            <p className="mt-2 text-2xl font-bold tabular-nums text-rose-600 dark:text-rose-400">
              {formatVND(totalSpent)}
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Danh mục chạm/vượt ngưỡng (≥80%)
            </p>
            <p
              className={`mt-2 text-2xl font-bold tabular-nums ${
                overCount > 0
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-emerald-600 dark:text-emerald-400"
              }`}
            >
              {overCount} / {budgetItems.length}
            </p>
          </div>
        </section>

        {/* Bố cục 2 cột */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Cột trái: Thiết lập / Cập nhật hạn mức */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80 lg:sticky lg:top-8 lg:col-span-5">
            <h2 className="mb-3 text-sm font-semibold text-zinc-800 dark:text-zinc-200">
              Đặt hạn mức danh mục
            </h2>
            <BudgetForm />
          </section>

          {/* Cột phải: Theo dõi mức sử dụng */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80 lg:col-span-7">
            <h2 className="mb-4 border-b border-zinc-200 pb-4 text-sm font-semibold text-zinc-800 dark:border-zinc-800 dark:text-zinc-200">
              Tình trạng ngân sách tháng này
            </h2>

            {budgetItems.length === 0 ? (
              <p className="py-8 text-center text-sm text-zinc-400 dark:text-zinc-500">
                Chưa có hạn mức nào. Hãy thiết lập ở cột bên trái để nhận cảnh
                báo khi chi tiêu vượt 80% hoặc 100%.
              </p>
            ) : (
              <ul className="grid gap-3">
                {budgetItems.map((item) => {
                  const isOver = item.percent >= 100;
                  const isWarning = item.percent >= 80 && item.percent < 100;
                  const barWidth = Math.min(100, item.percent);

                  const badgeClass = isOver
                    ? "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400"
                    : isWarning
                      ? "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400"
                      : "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400";

                  const barClass = isOver
                    ? "bg-rose-500"
                    : isWarning
                      ? "bg-amber-500"
                      : "bg-emerald-500";

                  return (
                    <li
                      key={item.id}
                      className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950/70"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-base font-semibold">
                            {CATEGORY_LABEL[item.category]}
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${badgeClass}`}
                          >
                            {isOver
                              ? `Vượt ngân sách (${item.percent}%)`
                              : isWarning
                                ? `Sắp chạm trần (${item.percent}%)`
                                : `An toàn (${item.percent}%)`}
                          </span>
                        </div>

                        <form action={deleteBudget}>
                          <input type="hidden" name="id" value={item.id} />
                          <button
                            aria-label={`Xóa ngân sách ${CATEGORY_LABEL[item.category]}`}
                            className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-500 transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-rose-400"
                          >
                            Xóa
                          </button>
                        </form>
                      </div>

                      <div className="mt-3 space-y-1.5">
                        <div className="flex justify-between text-xs text-zinc-600 dark:text-zinc-300">
                          <span>
                            Đã chi:{" "}
                            <strong className="tabular-nums">
                              {formatVND(item.spent)}
                            </strong>
                          </span>
                          <span>
                            Hạn mức:{" "}
                            <strong className="tabular-nums">
                              {formatVND(item.limit)}
                            </strong>
                          </span>
                        </div>

                        <div
                          role="progressbar"
                          aria-valuenow={item.percent}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          className="h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
                        >
                          <div
                            className={`h-full rounded-full transition-all ${barClass}`}
                            style={{ width: `${barWidth}%` }}
                          />
                        </div>

                        <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                          {item.spent > item.limit
                            ? `Vượt quá ${formatVND(item.spent - item.limit)}`
                            : `Còn lại ${formatVND(item.limit - item.spent)}`}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}