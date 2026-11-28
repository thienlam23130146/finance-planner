"use client";

import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
} from "recharts";
import { formatVND, type MonthlySummary } from "@/lib/finance";
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

const chartConfig = {
  income: {
    label: "Thu nhập",
    color: "#10b981",
  },
  expense: {
    label: "Chi tiêu",
    color: "#f43f5e",
  },
  trend: {
    label: "Xu hướng chi",
    color: "#f59e0b",
  },
} satisfies ChartConfig;

function formatCompactVND(value: number) {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, "")}tr`;
  }
  if (value >= 1_000) {
    return `${Math.round(value / 1_000)}k`;
  }
  return String(value);
}

export function MonthlyComparisonChart({ data }: { data: MonthlySummary[] }) {
  const current = data[data.length - 1]?.expense ?? 0;
  const previous = data[data.length - 2]?.expense ?? 0;

  let trendLabel = "Chưa có dữ liệu tháng trước";
  let trendBadgeClass =
    "border-zinc-300 bg-zinc-100 text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300";

  if (previous > 0) {
    const diffPercent = Math.round(((current - previous) / previous) * 100);
    if (diffPercent > 0) {
      trendLabel = `Chi tiêu tăng +${diffPercent}% so với tháng trước`;
      trendBadgeClass =
        "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400";
    } else if (diffPercent < 0) {
      trendLabel = `Chi tiêu giảm ${diffPercent}% so với tháng trước`;
      trendBadgeClass =
        "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400";
    } else {
      trendLabel = "Chi tiêu bằng tháng trước (0%)";
    }
  }

  return (
    <section
      aria-labelledby="monthly-comparison-heading"
      className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80 dark:shadow-lg"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            id="monthly-comparison-heading"
            className="text-base font-semibold text-zinc-900 dark:text-zinc-100"
          >
            So sánh Thu – Chi &amp; Xu hướng chi tiêu (6 tháng)
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Cột thể hiện tổng thu/chi từng tháng; đường liền nét theo dõi biến
            động chi tiêu
          </p>
        </div>

        <span
          className={`rounded-full border px-3 py-1 text-xs font-medium ${trendBadgeClass}`}
        >
          {trendLabel}
        </span>
      </div>

      {/* Biểu đồ trực quan */}
      <div aria-hidden="true">
        <ChartContainer config={chartConfig} className="h-72 w-full">
          <ComposedChart
            data={data}
            margin={{ top: 10, right: 12, left: 0, bottom: 0 }}
          >
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <YAxis
              tickFormatter={formatCompactVND}
              tickLine={false}
              axisLine={false}
              width={48}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  formatter={(value) => formatVND(Number(value))}
                />
              }
            />
            <ChartLegend content={<ChartLegendContent />} />
            <Bar
              dataKey="income"
              fill="var(--color-income)"
              radius={[6, 6, 0, 0]}
              maxBarSize={32}
            />
            <Bar
              dataKey="expense"
              fill="var(--color-expense)"
              radius={[6, 6, 0, 0]}
              maxBarSize={32}
            />
            <Line
              type="monotone"
              dataKey="trend"
              stroke="var(--color-trend)"
              strokeWidth={2.5}
              dot={{ r: 4, fill: "var(--color-trend)" }}
              activeDot={{ r: 6 }}
            />
          </ComposedChart>
        </ChartContainer>
      </div>

      {/* Bảng số liệu thay thế cho trình đọc màn hình */}
      <table className="sr-only">
        <caption>Báo cáo so sánh thu chi 6 tháng gần nhất</caption>
        <thead>
          <tr>
            <th scope="col">Tháng</th>
            <th scope="col">Thu nhập</th>
            <th scope="col">Chi tiêu</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={row.monthKey}>
              <th scope="row">{row.label}</th>
              <td>{formatVND(row.income)}</td>
              <td>{formatVND(row.expense)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}