import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/dal";
import { formatVND } from "@/lib/finance";
import { ExpensePieChart } from "./expense-pie-chart";
import { WishlistProgress } from "./wishlist-progress";
import { SignOutButton } from "../transactions/sign-out-button";
import { MilestoneNotifier } from "@/components/ui/milestone-notifier";

export default async function DashboardPage() {
  const user = await requireUser();

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfNextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  const [monthlyExpenses, totalIncome, totalExpense, wishlistItems] =
    await Promise.all([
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

  return (
    <main className="dark min-h-screen bg-zinc-950 px-4 py-8 text-zinc-100 sm:px-6 lg:px-8">
      <MilestoneNotifier items={wishlistItems} balance={balance} />

      <div className="mx-auto grid w-full max-w-6xl gap-6">
        {/* Thanh tiêu đề & điều hướng */}
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5 shadow-lg">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Tổng quan tài chính
            </h1>
            <p className="mt-0.5 text-xs text-zinc-400">
              Xin chào{" "}
              <span className="font-medium text-zinc-200">{user.name}</span> ·
              Tháng {now.getMonth() + 1}/{now.getFullYear()}
            </p>
          </div>

          <nav className="flex flex-wrap items-center gap-2">
            <Link
              href="/transactions"
              className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-zinc-800"
            >
              Giao dịch
            </Link>
            <Link
              href="/wishlist"
              className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-zinc-800"
            >
              Wishlist
            </Link>
            <div className="[&_button]:rounded-lg [&_button]:border [&_button]:border-zinc-700 [&_button]:bg-zinc-950 [&_button]:px-3 [&_button]:py-1.5 [&_button]:text-xs [&_button]:font-medium [&_button]:text-zinc-300 [&_button]:transition hover:[&_button]:border-red-500/40 hover:[&_button]:bg-red-500/10 hover:[&_button]:text-red-400">
              <SignOutButton />
            </div>
          </nav>
        </header>

        {/* Hàng thẻ tóm tắt chỉ số (1 cột trên mobile, 3 cột ngang trên màn hình rộng) */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5 shadow-lg">
            <p className="text-xs font-medium text-zinc-400">Số dư hiện tại</p>
            <p
              className={`mt-2 text-2xl font-bold tabular-nums ${
                balance >= 0 ? "text-emerald-400" : "text-rose-400"
              }`}
            >
              {formatVND(balance)}
            </p>
            <p className="mt-1 text-[11px] text-zinc-500">
              Khả dụng cho mục tiêu Wishlist
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5 shadow-lg">
            <p className="text-xs font-medium text-zinc-400">Tổng thu nhập</p>
            <p className="mt-2 text-2xl font-bold tabular-nums text-zinc-100">
              +{formatVND(income)}
            </p>
            <p className="mt-1 text-[11px] text-zinc-500">
              Tích lũy tất cả giao dịch thu
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5 shadow-lg">
            <p className="text-xs font-medium text-zinc-400">Tổng chi tiêu</p>
            <p className="mt-2 text-2xl font-bold tabular-nums text-rose-400">
              -{formatVND(expense)}
            </p>
            <p className="mt-1 text-[11px] text-zinc-500">
              Riêng tháng này: {formatVND(currentMonthExpense)}
            </p>
          </div>
        </section>

        {/* Biểu đồ chi tiêu & Tiến độ Wishlist (xếp dọc trên mobile, ngang nhau trên màn hình rộng) */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ExpensePieChart data={expenseChartData} />
          <WishlistProgress items={wishlistItems} balance={balance} />
        </section>
      </div>
    </main>
  );
}