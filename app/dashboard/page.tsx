import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/dal";
import { formatVND, summarizeLastMonths } from "@/lib/finance";
import { ExpensePieChart } from "./expense-pie-chart";
import { WishlistProgress } from "./wishlist-progress";
import { MonthlyComparisonChart } from "./monthly-comparison-chart";
import { SignOutButton } from "../transactions/sign-out-button";
import { MilestoneNotifier } from "@/components/ui/milestone-notifier";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export default async function DashboardPage() {
  const user = await requireUser();

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfNextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const startOfSixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  const [
    monthlyExpenses,
    totalIncome,
    totalExpense,
    wishlistItems,
    recentTransactions,
  ] = await Promise.all([
    prisma.transaction.groupBy({
      by: ["category"],
      _sum: { amount: true },
      where: {
        userId: user.id,
        type: "EXPENSE",
        date: {
          gte: startOfMonth,
          lt: startOfNextMonth,
        },
      },
    }),
    prisma.transaction.aggregate({
      _sum: { amount: true },
      where: { userId: user.id, type: "INCOME" },
    }),
    prisma.transaction.aggregate({
      _sum: { amount: true },
      where: { userId: user.id, type: "EXPENSE" },
    }),
    prisma.wishlistItem.findMany({
      where: { userId: user.id },
      orderBy: [{ priority: "desc" }, { cost: "asc" }],
    }),
    prisma.transaction.findMany({
      select: { date: true, type: true, amount: true },
      where: {
        userId: user.id,
        date: {
          gte: startOfSixMonthsAgo,
          lt: startOfNextMonth,
        },
      },
    }),
  ]);

  const income = totalIncome._sum.amount ?? 0;
  const expense = totalExpense._sum.amount ?? 0;
  const balance = income - expense;

  const expenseChartData = monthlyExpenses.map((row) => ({
    category: row.category,
    amount: row._sum.amount ?? 0,
  }));

  const currentMonthExpense = expenseChartData.reduce(
    (sum, item) => sum + item.amount,
    0,
  );

  const monthlyComparisonData = summarizeLastMonths(recentTransactions, 6, now);

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-8 text-zinc-900 transition-colors dark:bg-zinc-950 dark:text-zinc-100 sm:px-6 lg:px-8">
      <MilestoneNotifier items={wishlistItems} balance={balance} />

      <div className="mx-auto grid w-full max-w-6xl gap-6">
        {/* Thanh tiêu đề & điều hướng */}
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80 dark:shadow-lg">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Tổng quan tài chính
            </h1>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Xin chào{" "}
              <span className="font-medium text-zinc-800 dark:text-zinc-200">
                {user.name}
              </span>{" "}
              · Tháng {now.getMonth() + 1}/{now.getFullYear()}
            </p>
          </div>

          <nav className="flex flex-wrap items-center gap-2">
            <Link 
              href="/budgets"
              className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Ngân sách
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

        {/* Hàng thẻ tóm tắt chỉ số */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80 dark:shadow-lg">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Số dư hiện tại
            </p>
            <p
              className={`mt-2 text-2xl font-bold tabular-nums ${
                balance >= 0
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-rose-600 dark:text-rose-400"
              }`}
            >
              {formatVND(balance)}
            </p>
            <p className="mt-1 text-[11px] text-zinc-400 dark:text-zinc-500">
              Khả dụng cho mục tiêu Wishlist
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80 dark:shadow-lg">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Tổng thu nhập
            </p>
            <p className="mt-2 text-2xl font-bold tabular-nums text-zinc-900 dark:text-zinc-100">
              +{formatVND(income)}
            </p>
            <p className="mt-1 text-[11px] text-zinc-400 dark:text-zinc-500">
              Tích lũy tất cả giao dịch thu
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80 dark:shadow-lg">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Tổng chi tiêu
            </p>
            <p className="mt-2 text-2xl font-bold tabular-nums text-rose-600 dark:text-rose-400">
              -{formatVND(expense)}
            </p>
            <p className="mt-1 text-[11px] text-zinc-400 dark:text-zinc-500">
              Riêng tháng này: {formatVND(currentMonthExpense)}
            </p>
          </div>
        </section>

        {/* Biểu đồ chi tiêu & Tiến độ Wishlist */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ExpensePieChart data={expenseChartData} />
          <WishlistProgress items={wishlistItems} balance={balance} />
        </section>

        {/* Báo cáo so sánh 6 tháng & Xu hướng chi tiêu */}
        <MonthlyComparisonChart data={monthlyComparisonData} />
      </div>
    </main>
  );
}