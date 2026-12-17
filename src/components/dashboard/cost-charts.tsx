"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { PortfolioOptimizationResult } from "@/types/cost-engine";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface CostChartsProps {
  result: PortfolioOptimizationResult;
}

function formatUsd(val: number): string {
  return `$${val.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}

export function CostCharts({ result }: CostChartsProps) {
  const comparisonData = [
    {
      name: "Current Spend",
      amount: result.totalCurrentMonthlySpend,
      fill: "#334155",
    },
    {
      name: "Optimized Spend",
      amount: result.totalOptimizedMonthlySpend,
      fill: "#10b981",
    },
  ];

  const leverData = [
    { name: "Downgrade", savings: result.totalLevers.modelDowngrade },
    { name: "Caching", savings: result.totalLevers.promptCaching },
    { name: "Batch", savings: result.totalLevers.batchProcessing },
    { name: "Routing", savings: result.totalLevers.intelligentRouting },
    { name: "Capacity (20%)", savings: result.totalLevers.committedCapacity },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Before vs. After Monthly Spend
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={comparisonData}
                margin={{ top: 10, right: 16, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.4} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={formatUsd} tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(value) => [
                    `$${Number(value ?? 0).toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}/mo`,
                    "Monthly Spend",
                  ]}
                />
                <Bar dataKey="amount" radius={[6, 6, 0, 0]} maxBarSize={72}>
                  {comparisonData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Monthly Savings by Optimization Lever
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={leverData}
                margin={{ top: 10, right: 16, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" opacity={0.4} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tickFormatter={formatUsd} tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(value) => [
                    `$${Number(value ?? 0).toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}/mo`,
                    "Savings",
                  ]}
                />
                <Bar
                  dataKey="savings"
                  fill="#059669"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={56}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
