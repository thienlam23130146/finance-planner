"use client";

import { useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export default function LoginPage() {
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const label = isSignUp ? "Đăng ký" : "Đăng nhập";

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault(); // không xoá form khi báo lỗi
    setError("");
    setLoading(true);

    const data = new FormData(e.currentTarget);
    const input = {
      email: String(data.get("email")),
      password: String(data.get("password")),
      name: String(data.get("name") ?? ""),
    };

    const { error } = isSignUp
      ? await authClient.signUp.email(input)
      : await authClient.signIn.email(input);

    setLoading(false);
    if (error) return setError(error.message ?? "Lỗi");
    router.push("/transactions");
  }

  async function handleGithubLogin() {
    setError("");
    setLoading(true);
    const { error } = await authClient.signIn.social({
      provider: "github",
      callbackURL: "/transactions",
    });
    if (error) {
      setError(error.message ?? "Đăng nhập GitHub thất bại");
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-zinc-50 px-4 py-10 text-zinc-900 transition-colors dark:bg-zinc-950 dark:text-zinc-100 sm:px-6 lg:px-8">
      {/* Hiệu ứng ánh sáng nền nhẹ */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-emerald-500/15 blur-3xl dark:bg-emerald-500/10"
      />

      {/* Nút đổi giao diện Sáng / Tối */}
      <div className="fixed top-4 right-4 z-10">
        <ThemeToggle />
      </div>

      <div className="relative z-10 grid w-full max-w-5xl items-center gap-10 lg:grid-cols-12">
        {/* Cột trái (7/12): Giới thiệu & Thẻ mô phỏng trực quan */}
        <section className="hidden space-y-6 lg:col-span-7 lg:block">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Quản lý tài chính cá nhân thông minh
          </div>

          <div className="space-y-3">
            <h2 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
              Kiểm soát dòng tiền,{" "}
              <span className="text-emerald-600 dark:text-emerald-400">
                chạm đích Wishlist
              </span>
            </h2>
            <p className="max-w-lg text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Ghi chép thu chi hằng ngày, theo dõi tỷ lệ phân bổ ngân sách qua
              biểu đồ trực quan và nhận thông báo tự động ngay khi số dư đạt mốc
              tiết kiệm.
            </p>
          </div>

          {/* Thẻ xem trước giao diện Dashboard thu nhỏ */}
          <div className="grid max-w-lg gap-3 rounded-2xl border border-zinc-200 bg-white/90 p-5 shadow-sm backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/70">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  Số dư khả dụng mẫu
                </p>
                <p className="mt-0.5 text-xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                  12.500.000 ₫
                </p>
              </div>
              <span className="rounded-lg bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                +18% tháng này
              </span>
            </div>

            <div className="space-y-1.5 border-t border-zinc-100 pt-3 dark:border-zinc-800">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-zinc-700 dark:text-zinc-300">
                  Mục tiêu Wishlist · Tai nghe chống ồn
                </span>
                <span className="tabular-nums text-zinc-500 dark:text-zinc-400">
                  75%
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                <div className="h-full w-3/4 rounded-full bg-emerald-500" />
              </div>
            </div>
          </div>

          {/* 3 điểm nổi bật */}
          <div className="grid max-w-lg grid-cols-3 gap-3 text-xs">
            <div className="rounded-xl border border-zinc-200 bg-white/70 p-3 dark:border-zinc-800/80 dark:bg-zinc-900/50">
              <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                Thu &amp; Chi
              </p>
              <p className="mt-0.5 text-zinc-500 dark:text-zinc-400">
                Lọc nhanh theo tháng, danh mục
              </p>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-white/70 p-3 dark:border-zinc-800/80 dark:bg-zinc-900/50">
              <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                Biểu đồ tròn
              </p>
              <p className="mt-0.5 text-zinc-500 dark:text-zinc-400">
                Trực quan hóa chi tiêu hàng tháng
              </p>
            </div>
            <div className="rounded-xl border border-zinc-200 bg-white/70 p-3 dark:border-zinc-800/80 dark:bg-zinc-900/50">
              <p className="font-semibold text-zinc-900 dark:text-zinc-100">
                Mốc 50–100%
              </p>
              <p className="mt-0.5 text-zinc-500 dark:text-zinc-400">
                Thông báo tiến độ mua sắm
              </p>
            </div>
          </div>
        </section>

        {/* Cột phải (5/12): Khung Đăng nhập / Đăng ký */}
        <section className="mx-auto w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-md dark:border-zinc-800 dark:bg-zinc-900/90 dark:shadow-2xl sm:p-8 lg:col-span-5">
          {/* Logo & Tiêu đề */}
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                className="h-5 w-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                />
              </svg>
            </div>
            <div>
              <p className="text-xs font-semibold tracking-wide text-emerald-600 uppercase dark:text-emerald-400">
                Finance Planner
              </p>
              <h1 className="text-xl font-bold">{label}</h1>
            </div>
          </div>

          {/* Thanh chuyển đổi nhanh Đăng nhập / Đăng ký */}
          <div className="mb-5 grid grid-cols-2 rounded-xl border border-zinc-200 bg-zinc-100 p-1 dark:border-zinc-800 dark:bg-zinc-950">
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setIsSignUp(false);
                setError("");
              }}
              className={`rounded-lg py-1.5 text-xs font-semibold transition ${
                !isSignUp
                  ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100"
                  : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
              }`}
            >
              Đăng nhập
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setIsSignUp(true);
                setError("");
              }}
              className={`rounded-lg py-1.5 text-xs font-semibold transition ${
                isSignUp
                  ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-zinc-100"
                  : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
              }`}
            >
              Đăng ký
            </button>
          </div>

          <form onSubmit={handleSubmit} className="grid gap-3.5">
            {isSignUp && (
              <div className="space-y-1">
                <label
                  htmlFor="name"
                  className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                >
                  Tên hiển thị
                </label>
                <input
                  id="name"
                  name="name"
                  placeholder="Ví dụ: Thiên Lam"
                  required
                  className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                />
              </div>
            )}

            <div className="space-y-1">
              <label
                htmlFor="email"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="ban@example.com"
                required
                className="w-full rounded-lg border border-zinc-300 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="password"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                Mật khẩu
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Tối thiểu 8 ký tự"
                  minLength={8}
                  required
                  className="w-full rounded-lg border border-zinc-300 bg-zinc-50 py-2 pr-14 pl-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-emerald-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[11px] font-medium text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                >
                  {showPassword ? "Ẩn" : "Hiện"}
                </button>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400"
              >
                {error}
              </p>
            )}

            <button
              disabled={loading}
              className="mt-1 rounded-lg bg-emerald-500 py-2.5 text-sm font-semibold text-zinc-950 shadow-sm transition hover:bg-emerald-400 disabled:opacity-50"
            >
              {loading ? "Đang xử lý..." : label}
            </button>
          </form>

          <div className="my-5 flex items-center gap-2 text-xs text-zinc-400 dark:text-zinc-500">
            <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
            <span>hoặc tiếp tục với</span>
            <span className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={handleGithubLogin}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-300 bg-zinc-50 py-2.5 text-sm font-medium text-zinc-800 transition hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="h-4 w-4 fill-current"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
              />
            </svg>
            Đăng nhập với GitHub
          </button>
        </section>
      </div>
    </main>
  );
}