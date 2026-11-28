"use client";

import { useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function HomePage() {
  const router = useRouter();
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isRegister) {
        const res = await authClient.signUp.email({
          email,
          password,
          name: name.trim() || email.split("@")[0],
        });
        if (res.error) {
          setError(res.error.message ?? "Đăng ký thất bại");
          return;
        }
      } else {
        const res = await authClient.signIn.email({
          email,
          password,
        });
        if (res.error) {
          setError(res.error.message ?? "Email hoặc mật khẩu không đúng");
          return;
        }
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Không thể kết nối đến máy chủ. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-950 px-4 text-zinc-100">
      <div className="grid w-full max-w-4xl gap-8 md:grid-cols-2 md:items-center">
        {/* Cột trái: Giới thiệu ứng dụng */}
        <section className="space-y-4">
          <span className="inline-block rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400">
            Quản lý tài chính cá nhân
          </span>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Kiểm soát thu chi &amp; chinh phục mục tiêu Wishlist
          </h1>
          <p className="text-sm leading-relaxed text-zinc-400">
            Theo dõi dòng tiền hàng ngày, trực quan hóa tỉ lệ chi tiêu theo danh
            mục và nhận thông báo tự động khi số dư chạm các mốc tiết kiệm quan
            trọng.
          </p>
          <ul className="space-y-2 pt-2 text-sm text-zinc-300">
            <li>• Ghi chép &amp; lọc giao dịch thu chi nhanh chóng</li>
            <li>• Biểu đồ phân tích chi tiêu trực quan theo tháng</li>
            <li>• Theo dõi tiến độ &amp; thông báo mốc Wishlist 50% – 100%</li>
          </ul>
        </section>

        {/* Cột phải: Khung Đăng nhập / Đăng ký */}
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-6 shadow-xl sm:p-8">
          <div className="mb-6">
            <h2 className="text-xl font-semibold">
              {isRegister ? "Tạo tài khoản mới" : "Đăng nhập"}
            </h2>
            <p className="mt-1 text-xs text-zinc-400">
              {isRegister
                ? "Nhập thông tin bên dưới để bắt đầu quản lý tài chính"
                : "Chào mừng quay trở lại Finance Planner"}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <div className="space-y-1.5">
                <label htmlFor="name" className="block text-xs font-medium text-zinc-300">
                  Tên hiển thị
                </label>
                <input
                  id="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ví dụ: Thiên Lam"
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="email" className="block text-xs font-medium text-zinc-300">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ban@example.com"
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="password" className="block text-xs font-medium text-zinc-300">
                Mật khẩu
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Tối thiểu 8 ký tự"
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            {error && (
              <p role="alert" className="rounded-lg bg-red-500/10 p-2.5 text-xs text-red-400">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-emerald-500 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-50"
            >
              {loading
                ? "Đang xử lý..."
                : isRegister
                  ? "Đăng ký tài khoản"
                  : "Đăng nhập"}
            </button>
          </form>

          <div className="mt-5 border-t border-zinc-800 pt-4 text-center text-xs text-zinc-400">
            {isRegister ? "Đã có tài khoản?" : "Chưa có tài khoản?"}{" "}
            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setError("");
              }}
              className="font-medium text-emerald-400 hover:underline"
            >
              {isRegister ? "Đăng nhập ngay" : "Đăng ký miễn phí"}
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}