'use client';

import { PieChart as PieChartIcon } from 'lucide-react';
import type { FinancialMonthData } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Pie, PieChart, Cell } from 'recharts';
import { Skeleton } from '../ui/skeleton';

interface SpendingPieChartProps {
  data: FinancialMonthData | null;
  isLoading: boolean;
}

const CHART_COLORS = [
  'hsl(var(--chart-1))',
  'hsl(var(--chart-2))',
  'hsl(var(--chart-3))',
  'hsl(var(--chart-4))',
  'hsl(var(--chart-5))',
  'hsl(var(--primary))'
];

export default function SpendingPieChart({ data, isLoading }: SpendingPieChartProps) {
  const chartData = data ? [
    { name: 'Rent', value: data.rent, fill: CHART_COLORS[0] },
    { name: 'Food', value: data.food, fill: CHART_COLORS[1] },
    { name: 'Transport', value: data.transport, fill: CHART_COLORS[2] },
    { name: 'Entertainment', value: data.entertainment, fill: CHART_COLORS[3] },
    { name: 'EMIs', value: data.emi, fill: CHART_COLORS[4] },
    { name: 'Credit Card', value: data.creditCardUsage, fill: CHART_COLORS[5] },
  ] : [];

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </CardHeader>
        <CardContent className="flex justify-center items-center h-[250px]">
          <Skeleton className="h-48 w-48 rounded-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
            <PieChartIcon className="text-accent" />
            Spending Breakdown
        </CardTitle>
        <CardDescription>How your income is distributed across expenses.</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={{}} className="mx-auto aspect-square h-[250px]">
          <PieChart>
            <ChartTooltip content={<ChartTooltipContent nameKey="name" hideLabel />} />
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={100}
              innerRadius={60}
              paddingAngle={2}
              labelLine={false}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Pie>
          </PieChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
