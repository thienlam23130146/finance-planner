import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/dal";
import { formatVND, getDateRange } from "@/lib/finance";
import { transactionFilterSchema } from "@/lib/validation";
import { Category } from "@/generated/prisma/enums";
import { TransactionForm } from "./transaction-form";
import { TransactionFilters } from "./transaction-filters";
import { deleteTransaction } from "./actions";
import { SignOutButton } from "./sign-out-button";
import { ThemeToggle } from "@/components/ui/theme-toggle";

const CATEGORY_LABEL: Record<Category, string> = {
  FOOD: "Ăn uống",
  TRANSPORT: "Di chuyển",
  SALARY: "Lương",
  OTHER: "Khác",
};

export default async function TransactionsPage({
  searchParams,
}: PageProps<"/transactions">) {
  const user = await requireUser();
  const filter = transactionFilterSchema
    .catch({ range: "this-month" })
    .parse(await searchParams);

  const rows = await prisma.transaction.findMany({
    where: {
      userId: user.id,
      date: getDateRange(filter.range),
      type: filter.type,
      category: filter.category,
    },
    orderBy: { date: "desc" },
  });

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-8 text-zinc-900 transition-colors dark:bg-zinc-950 dark:text-zinc-100 sm:px-6 lg:px-8">
      <div className="mx-auto grid w-full max-w-6xl gap-6">
        {/* Thanh tiêu đề & điều hướng */}
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80 dark:shadow-lg">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Giao dịch</h1>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Xin chào{" "}
              <span className="font-medium text-zinc-800 dark:text-zinc-200">
                {user.name}
              </span>{" "}
              ({user.email})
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
              href="/dashboard"
              className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Tài chính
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

        {/* Bố cục chính: 1 cột trên mobile, 2 cột ngang nhau trên màn hình rộng */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Cột trái (5/12): Khung thêm giao dịch mới */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80 dark:shadow-lg lg:sticky lg:top-8 lg:col-span-5">
            <h2 className="mb-3 text-sm font-semibold text-zinc-800 dark:text-zinc-200">
              Thêm giao dịch mới
            </h2>
            <div className="[&_form]:grid [&_form]:gap-3 [&_input]:w-full [&_input]:rounded-lg [&_input]:border [&_input]:border-zinc-300 [&_input]:bg-zinc-50 [&_input]:px-3 [&_input]:py-2 [&_input]:text-sm [&_input]:text-zinc-900 [&_input]:placeholder:text-zinc-400 [&_input]:focus:border-emerald-500 [&_input]:focus:outline-none dark:[&_input]:border-zinc-700 dark:[&_input]:bg-zinc-950 dark:[&_input]:text-zinc-100 dark:[&_input]:placeholder:text-zinc-500 [&_select]:w-full [&_select]:rounded-lg [&_select]:border [&_select]:border-zinc-300 [&_select]:bg-zinc-50 [&_select]:px-3 [&_select]:py-2 [&_select]:text-sm [&_select]:text-zinc-900 [&_select]:focus:border-emerald-500 [&_select]:focus:outline-none dark:[&_select]:border-zinc-700 dark:[&_select]:bg-zinc-950 dark:[&_select]:text-zinc-100 [&_button]:mt-1 [&_button]:rounded-lg [&_button]:bg-emerald-500 [&_button]:py-2 [&_button]:text-sm [&_button]:font-semibold [&_button]:text-zinc-950 [&_button]:transition hover:[&_button]:bg-emerald-400 disabled:[&_button]:opacity-50">
              <TransactionForm />
            </div>
          </section>

          {/* Cột phải (7/12): Bộ lọc & Lịch sử giao dịch */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80 dark:shadow-lg lg:col-span-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 pb-4 dark:border-zinc-800">
              <h2 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                Lịch sử giao dịch{" "}
                <span className="ml-1.5 rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-normal text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                  {rows.length}
                </span>
              </h2>

              <div className="[&_form]:flex [&_form]:flex-wrap [&_form]:items-center [&_form]:gap-2 [&_select]:rounded-lg [&_select]:border [&_select]:border-zinc-300 [&_select]:bg-zinc-50 [&_select]:px-2.5 [&_select]:py-1.5 [&_select]:text-xs [&_select]:text-zinc-700 [&_select]:focus:border-emerald-500 [&_select]:focus:outline-none dark:[&_select]:border-zinc-700 dark:[&_select]:bg-zinc-950 dark:[&_select]:text-zinc-200 [&_button]:rounded-lg [&_button]:border [&_button]:border-zinc-300 [&_button]:bg-zinc-100 [&_button]:px-3 [&_button]:py-1.5 [&_button]:text-xs [&_button]:font-medium [&_button]:text-zinc-700 hover:[&_button]:bg-zinc-200 dark:[&_button]:border-zinc-700 dark:[&_button]:bg-zinc-800 dark:[&_button]:text-zinc-200 dark:hover:[&_button]:bg-zinc-700">
                <TransactionFilters {...filter} />
              </div>
            </div>

            {rows.length === 0 ? (
              <p className="py-8 text-center text-sm text-zinc-400 dark:text-zinc-500">
                Không có giao dịch nào phù hợp với bộ lọc hiện tại.
              </p>
            ) : (
              <ul className="divide-y divide-zinc-200 dark:divide-zinc-800/80">
                {rows.map((t) => {
                  const isIncome = t.type === "INCOME";
                  return (
                    <li
                      key={t.id}
                      className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          {t.description || "Không có mô tả"}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                          <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                            {CATEGORY_LABEL[t.category]}
                          </span>
                          <span>
                            {new Date(t.date).toLocaleDateString("vi-VN")}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span
                          className={`text-sm font-semibold tabular-nums ${
                            isIncome
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-rose-600 dark:text-rose-400"
                          }`}
                        >
                          {isIncome ? "+" : "-"}
                          {formatVND(t.amount)}
                        </span>

                        <form action={deleteTransaction}>
                          <input type="hidden" name="id" value={t.id} />
                          <button
                            aria-label={`Xoá giao dịch ${t.description}`}
                            className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-500 transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400 dark:hover:text-rose-400"
                          >
                            Xoá
                          </button>
                        </form>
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