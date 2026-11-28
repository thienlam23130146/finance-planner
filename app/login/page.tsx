"use client";

import { useState, type SubmitEvent } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function LoginPage() {
  const router = useRouter();
  const [isSignUp, setIsSignUp] = useState(false);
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
    <main className="flex min-h-screen items-center justify-center bg-zinc-950 p-4 text-zinc-100">
      <div className="w-full max-w-sm rounded-2xl border border-zinc-800 bg-zinc-900/80 p-6 shadow-xl">
        <div className="mb-5">
          <p className="text-xs font-medium text-emerald-400">Finance Planner</p>
          <h1 className="mt-1 text-2xl font-bold">{label}</h1>
          <p className="mt-1 text-xs text-zinc-400">
            {isSignUp
              ? "Tạo tài khoản để quản lý thu chi và Wishlist"
              : "Đăng nhập để tiếp tục theo dõi tài chính"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-3">
          {isSignUp && (
            <input
              name="name"
              placeholder="Tên"
              required
              className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
            />
          )}

          <input
            name="email"
            type="email"
            placeholder="Email"
            required
            className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
          />

          <input
            name="password"
            type="password"
            placeholder="Mật khẩu (≥ 8 ký tự)"
            minLength={8}
            required
            className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
          />

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-400"
            >
              {error}
            </p>
          )}

          <button
            disabled={loading}
            className="mt-1 rounded-lg bg-emerald-500 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-50"
          >
            {loading ? "Đang xử lý..." : label}
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError("");
            }}
            className="text-center text-xs text-zinc-400 hover:text-zinc-200 hover:underline"
          >
            {isSignUp ? "Đã có tài khoản? Đăng nhập" : "Chưa có tài khoản? Tạo tài khoản"}
          </button>
        </form>

        <div className="my-4 flex items-center gap-2 text-xs text-zinc-500">
          <span className="h-px flex-1 bg-zinc-800" />
          <span>hoặc</span>
          <span className="h-px flex-1 bg-zinc-800" />
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={handleGithubLogin}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-950 py-2 text-sm font-medium transition hover:bg-zinc-800 disabled:opacity-50"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 fill-current">
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
            />
          </svg>
          Đăng nhập với GitHub
        </button>
      </div>
    </main>
  );
}