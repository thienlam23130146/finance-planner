import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/dal";
import { formatVND } from "@/lib/finance";
import { WishlistForm } from "./wishlist-form";
import { SignOutButton } from "../transactions/sign-out-button";
import { deleteWishlistItem, purchaseWishlistItem } from "./actions";
import { MilestoneNotifier } from "@/components/ui/milestone-notifier";
import { ThemeToggle } from "@/components/ui/theme-toggle";

const PRIORITY_META: Record<string, { label: string; badgeClass: string }> = {
  HIGH: {
    label: "Ưu tiên cao",
    badgeClass:
      "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400",
  },
  MEDIUM: {
    label: "Trung bình",
    badgeClass:
      "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
  LOW: {
    label: "Ưu tiên thấp",
    badgeClass:
      "border-zinc-300 bg-zinc-100 text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  },
};

export default async function WishlistPage() {
  const user = await requireUser();

  const [items, thu, chi] = await Promise.all([
    prisma.wishlistItem.findMany({
      where: { userId: user.id },
      orderBy: [{ priority: "desc" }, { createdAt: "desc" }],
    }),
    prisma.transaction.aggregate({
      _sum: { amount: true },
      where: { userId: user.id, type: "INCOME" },
    }),
    prisma.transaction.aggregate({
      _sum: { amount: true },
      where: { userId: user.id, type: "EXPENSE" },
    }),
  ]);

  const soDu = (thu._sum.amount ?? 0) - (chi._sum.amount ?? 0);
  const tongWishlist = items.reduce((sum, item) => sum + item.cost, 0);
  const soMonDuTien = items.filter((item) => soDu >= item.cost).length;

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-8 text-zinc-900 transition-colors dark:bg-zinc-950 dark:text-zinc-100 sm:px-6 lg:px-8">
      <MilestoneNotifier items={items} balance={soDu} />

      <div className="mx-auto grid w-full max-w-6xl gap-6">
        {/* Thanh tiêu đề & điều hướng */}
        <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80 dark:shadow-lg">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Wishlist</h1>
            <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
              Xin chào{" "}
              <span className="font-medium text-zinc-800 dark:text-zinc-200">
                {user.name}
              </span>{" "}
              · Theo dõi mục tiêu mua sắm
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
              href="/transactions"
              className="rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              Giao dịch
            </Link>
            
            <div className="[&_button]:rounded-lg [&_button]:border [&_button]:border-zinc-300 [&_button]:bg-zinc-50 [&_button]:px-3 [&_button]:py-1.5 [&_button]:text-xs [&_button]:font-medium [&_button]:text-zinc-700 [&_button]:transition hover:[&_button]:border-red-500/40 hover:[&_button]:bg-red-500/10 hover:[&_button]:text-red-600 dark:[&_button]:border-zinc-700 dark:[&_button]:bg-zinc-950 dark:[&_button]:text-zinc-300 dark:hover:[&_button]:text-red-400">
              <SignOutButton />
            </div>
            <ThemeToggle />
          </nav>
        </header>

        {/* Thẻ thống kê nhanh */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80 dark:shadow-lg">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Số dư hiện có
            </p>
            <p
              className={`mt-2 text-2xl font-bold tabular-nums ${
                soDu >= 0
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-rose-600 dark:text-rose-400"
              }`}
            >
              {formatVND(soDu)}
            </p>
            <p className="mt-1 text-[11px] text-zinc-400 dark:text-zinc-500">
              Dùng để đối chiếu tiến độ từng món
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80 dark:shadow-lg">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Tổng giá trị mục tiêu ({items.length} món)
            </p>
            <p className="mt-2 text-2xl font-bold tabular-nums text-zinc-900 dark:text-zinc-100">
              {formatVND(tongWishlist)}
            </p>
            <p className="mt-1 text-[11px] text-zinc-400 dark:text-zinc-500">
              {soDu >= tongWishlist
                ? "Đã đủ số dư cho toàn bộ danh sách"
                : `Còn thiếu ${formatVND(Math.max(0, tongWishlist - soDu))} để mua hết`}
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80 dark:shadow-lg">
            <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
              Sẵn sàng mua
            </p>
            <p className="mt-2 text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              {soMonDuTien} / {items.length}
            </p>
            <p className="mt-1 text-[11px] text-zinc-400 dark:text-zinc-500">
              Mục tiêu đã đạt 100% số dư
            </p>
          </div>
        </section>

        {/* Bố cục chính: 1 cột trên mobile, 2 cột ngang nhau trên màn hình rộng */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Cột trái (5/12): Khung thêm mục tiêu mới */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80 dark:shadow-lg lg:sticky lg:top-8 lg:col-span-5">
            <h2 className="mb-3 text-sm font-semibold text-zinc-800 dark:text-zinc-200">
              Thêm mục tiêu Wishlist
            </h2>
            <div className="[&_form]:grid [&_form]:gap-3 [&_input]:w-full [&_input]:rounded-lg [&_input]:border [&_input]:border-zinc-300 [&_input]:bg-zinc-50 [&_input]:px-3 [&_input]:py-2 [&_input]:text-sm [&_input]:text-zinc-900 [&_input]:placeholder:text-zinc-400 [&_input]:focus:border-emerald-500 [&_input]:focus:outline-none dark:[&_input]:border-zinc-700 dark:[&_input]:bg-zinc-950 dark:[&_input]:text-zinc-100 dark:[&_input]:placeholder:text-zinc-500 [&_select]:w-full [&_select]:rounded-lg [&_select]:border [&_select]:border-zinc-300 [&_select]:bg-zinc-50 [&_select]:px-3 [&_select]:py-2 [&_select]:text-sm [&_select]:text-zinc-900 [&_select]:focus:border-emerald-500 [&_select]:focus:outline-none dark:[&_select]:border-zinc-700 dark:[&_select]:bg-zinc-950 dark:[&_select]:text-zinc-100 [&_button]:mt-1 [&_button]:rounded-lg [&_button]:bg-emerald-500 [&_button]:py-2 [&_button]:text-sm [&_button]:font-semibold [&_button]:text-zinc-950 [&_button]:transition hover:[&_button]:bg-emerald-400 disabled:[&_button]:opacity-50">
              <WishlistForm />
            </div>
          </section>

          {/* Cột phải (7/12): Danh sách mục tiêu */}
          <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80 dark:shadow-lg lg:col-span-7">
            <div className="mb-4 flex items-center justify-between border-b border-zinc-200 pb-4 dark:border-zinc-800">
              <h2 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                Danh sách mục tiêu{" "}
                <span className="ml-1.5 rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-normal text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                  {items.length}
                </span>
              </h2>
            </div>

            {items.length === 0 ? (
              <p className="py-8 text-center text-sm text-zinc-400 dark:text-zinc-500">
                Chưa có mục tiêu nào trong Wishlist. Hãy thêm món đồ đầu tiên ở
                cột bên trái.
              </p>
            ) : (
              <ul className="grid gap-3">
                {items.map((item) => {
                  const duTien = soDu >= item.cost;
                  const percent =
                    item.cost > 0
                      ? Math.min(
                          100,
                          Math.max(0, Math.round((soDu / item.cost) * 100)),
                        )
                      : 100;
                  const priorityInfo =
                    PRIORITY_META[item.priority] ?? PRIORITY_META.MEDIUM;

                  return (
                    <li
                      key={item.id}
                      className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 transition hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-950/70 dark:hover:border-zinc-700"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate text-base font-semibold text-zinc-900 dark:text-zinc-100">
                              {item.name}
                            </p>
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[11px] font-medium ${priorityInfo.badgeClass}`}
                            >
                              {priorityInfo.label}
                            </span>
                          </div>

                          <p className="mt-1 text-sm font-medium tabular-nums text-zinc-600 dark:text-zinc-300">
                            {formatVND(item.cost)}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <form action={purchaseWishlistItem}>
                            <input type="hidden" name="id" value={item.id} />
                            <button
                              className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 transition hover:bg-emerald-500/20 dark:text-emerald-400"
                              title="Ghi nhận chi tiêu và xóa khỏi wishlist"
                            >
                              Đã mua
                            </button>
                          </form>

                          <form action={deleteWishlistItem}>
                            <input type="hidden" name="id" value={item.id} />
                            <button
                              aria-label={`Xóa ${item.name}`}
                              className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-500 transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:text-rose-400"
                            >
                              Xóa
                            </button>
                          </form>
                        </div>
                      </div>

                      {/* Thanh tiến độ tiết kiệm */}
                      <div className="mt-3 space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span
                            className={
                              duTien
                                ? "font-medium text-emerald-600 dark:text-emerald-400"
                                : "text-amber-600 dark:text-amber-400"
                            }
                          >
                            {duTien
                              ? "Đủ số dư để mua"
                              : `Còn thiếu ${formatVND(item.cost - soDu)}`}
                          </span>
                          <span className="tabular-nums text-zinc-500 dark:text-zinc-400">
                            {percent}%
                          </span>
                        </div>

                        <div
                          role="progressbar"
                          aria-valuenow={percent}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-label={`Tiến độ tiết kiệm cho ${item.name}`}
                          className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800"
                        >
                          <div
                            className={`h-full rounded-full transition-all ${
                              duTien
                                ? "bg-emerald-500 dark:bg-emerald-400"
                                : "bg-amber-500 dark:bg-amber-400"
                            }`}
                            style={{ width: `${percent}%` }}
                          />
                        </div>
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