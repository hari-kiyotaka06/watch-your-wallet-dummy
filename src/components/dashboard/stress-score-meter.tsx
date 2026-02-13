'use client';

import { useMemo } from 'react';
import { TrendingUp, AlertTriangle, ShieldCheck } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer } from '@/components/ui/chart';
import { RadialBar, RadialBarChart } from 'recharts';
import { Skeleton } from '../ui/skeleton';
import { getRiskLevel, riskStyles } from '@/lib/finance';
import type { getSmartRecommendations } from '@/lib/finance';

interface StressScoreMeterProps {
  score: number | undefined;
  recommendations: ReturnType<typeof getSmartRecommendations> | null;
  isLoading: boolean;
}

export default function StressScoreMeter({ score, recommendations, isLoading }: StressScoreMeterProps) {
  const riskLevel = useMemo(() => getRiskLevel(score), [score]);
  const styles = riskStyles[riskLevel];
  
  const chartData = [{ name: 'score', value: score ?? 0 }];

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center gap-4">
          <Skeleton className="h-40 w-40 rounded-full" />
          <div className="text-center w-full">
            <Skeleton className="h-5 w-1/4 mx-auto mb-2" />
            <Skeleton className="h-4 w-3/4 mx-auto" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="items-center pb-0">
        <CardTitle className="font-headline flex items-center gap-2">
            <TrendingUp className="text-accent" />
            Financial Stress
        </CardTitle>
        <CardDescription>{riskLevel} Risk</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center justify-center gap-2">
        <div className="relative h-[200px] w-[200px]">
            <ChartContainer
                config={{}}
                className="absolute inset-0 h-full w-full"
            >
                <RadialBarChart
                    data={chartData}
                    startAngle={-225}
                    endAngle={45}
                    innerRadius="80%"
                    outerRadius="100%"
                    barSize={20}
                >
                    <RadialBar
                        background={{ fill: 'hsl(var(--muted))' }}
                        dataKey="value"
                        cornerRadius={10}
                        className={styles.fillColor}
                    />
                </RadialBarChart>
            </ChartContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-5xl font-bold font-headline" style={{ color: styles.rawColor }}>
                    {score?.toFixed(0) ?? 'N/A'}
                </span>
                <p className="text-sm text-muted-foreground">out of 100</p>
            </div>
        </div>
        {recommendations && (
          <div className="mt-4 text-center bg-muted/50 p-4 rounded-lg w-full">
            <h4 className="font-semibold text-sm flex items-center justify-center gap-2">
              {riskLevel === 'Low' && <ShieldCheck className="h-4 w-4 text-green-500" />}
              {riskLevel === 'Moderate' && <AlertTriangle className="h-4 w-4 text-yellow-500" />}
              {riskLevel === 'High' && <AlertTriangle className="h-4 w-4 text-red-500" />}
              {recommendations.title}
            </h4>
            <p className="text-xs text-muted-foreground mt-1">{recommendations.text}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
