'use client';

import type { CalculatedMetrics } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { TrendingUp, TrendingDown, PiggyBank, Ratio } from 'lucide-react';

interface KeyMetricsCardProps {
  metrics: CalculatedMetrics | null;
  isLoading: boolean;
}

const MetricItem = ({ icon: Icon, label, value, unit, isLoading }: { icon: React.ElementType, label: string, value: number | undefined, unit: string, isLoading: boolean }) => (
  <div className="flex items-start gap-4">
    <div className="bg-muted p-3 rounded-lg">
      <Icon className="h-5 w-5 text-muted-foreground" />
    </div>
    <div>
      <p className="text-sm text-muted-foreground">{label}</p>
      {isLoading ? <Skeleton className="h-6 w-20 mt-1" /> : (
        <p className="text-2xl font-semibold font-headline">
          {value?.toFixed(0) ?? 'N/A'}{unit}
        </p>
      )}
    </div>
  </div>
);

export default function KeyMetricsCard({ metrics, isLoading }: KeyMetricsCardProps) {
  return (
    <Card className="md:col-span-2">
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
            <Ratio className="text-accent"/>
            Key Ratios
        </CardTitle>
        <CardDescription>Your essential financial health indicators.</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <MetricItem
          icon={TrendingDown}
          label="Debt-to-Income"
          value={metrics?.dti}
          unit="%"
          isLoading={isLoading}
        />
        <MetricItem
          icon={TrendingDown}
          label="Expense Ratio"
          value={metrics?.expenseRatio}
          unit="%"
          isLoading={isLoading}
        />
        <MetricItem
          icon={PiggyBank}
          label="Savings Rate"
          value={metrics?.savingsRate}
          unit="%"
          isLoading={isLoading}
        />
      </CardContent>
    </Card>
  );
}
