'use client';

import type { FinancialPerformanceComparisonOutput } from '@/ai/flows/financial-performance-comparison-flow';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Skeleton } from '@/components/ui/skeleton';
import { Sparkles, ArrowUpCircle, ArrowDownCircle, Trophy } from 'lucide-react';

interface PerformanceComparisonCardProps {
  data: FinancialPerformanceComparisonOutput | null;
  isLoading: boolean;
}

export default function PerformanceComparisonCard({ data, isLoading }: PerformanceComparisonCardProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2">
            <Sparkles className="text-accent" />
            AI Financial Coach
          </CardTitle>
          <CardDescription>No data available for comparison.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const { comparisonSummary, improvements, declines, challenges } = data;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
          <Sparkles className="text-accent" />
          AI Financial Coach
        </CardTitle>
        <CardDescription>{comparisonSummary}</CardDescription>
      </CardHeader>
      <CardContent>
        <Accordion type="multiple" defaultValue={['improvements', 'declines', 'challenges']}>
          {improvements?.length > 0 && (
            <AccordionItem value="improvements">
              <AccordionTrigger>
                <div className="flex items-center gap-2">
                  <ArrowUpCircle className="text-green-500" /> Improvements
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
                  {improvements.map((item, index) => <li key={index}>{item}</li>)}
                </ul>
              </AccordionContent>
            </AccordionItem>
          )}

          {declines?.length > 0 && (
            <AccordionItem value="declines">
              <AccordionTrigger>
                <div className="flex items-center gap-2">
                  <ArrowDownCircle className="text-red-500" /> Declines
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
                  {declines.map((item, index) => <li key={index}>{item}</li>)}
                </ul>
              </AccordionContent>
            </AccordionItem>
          )}

          {challenges?.length > 0 && (
            <AccordionItem value="challenges">
              <AccordionTrigger>
                <div className="flex items-center gap-2">
                  <Trophy className="text-yellow-500" /> Next Month's Challenges
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
                  {challenges.map((item, index) => <li key={index}>{item}</li>)}
                </ul>
              </AccordionContent>
            </AccordionItem>
          )}
        </Accordion>
      </CardContent>
    </Card>
  );
}
