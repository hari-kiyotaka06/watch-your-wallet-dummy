'use client';

import type { SubscriptionAnomalyDetectorOutput } from '@/ai/flows/subscription-anomaly-detector-flow';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { BellRing, CheckCircle } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

interface SubscriptionAnomalyCardProps {
  data: SubscriptionAnomalyDetectorOutput | null;
  isLoading: boolean;
}

export default function SubscriptionAnomalyCard({ data, isLoading }: SubscriptionAnomalyCardProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </CardHeader>
        <CardContent className="space-y-4">
            <Skeleton className="h-8 w-full" />
            <Skeleton className="h-8 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!data || data.anomalousSubscriptions.length === 0) {
    return (
        <Card className="flex flex-col justify-center items-center text-center h-full p-6">
            <CheckCircle className="h-12 w-12 text-green-500 mb-4" />
            <CardTitle className="font-headline">No Subscription Anomalies</CardTitle>
            <CardDescription className="mt-2">All your upcoming renewals look fine relative to your financial stress forecast.</CardDescription>
        </Card>
    );
  }

  const { anomalousSubscriptions, overallRecommendation } = data;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
          <BellRing className="text-accent" />
          Subscription Anomalies
        </CardTitle>
        <CardDescription>AI-flagged renewals during high-stress periods.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4 max-h-48 overflow-y-auto pr-2">
            {anomalousSubscriptions.map((sub, index) => (
            <div key={index} className="flex justify-between items-start">
                <div>
                    <p className="font-semibold">{sub.name}</p>
                    <p className="text-sm text-muted-foreground">{sub.reason}</p>
                </div>
                <Badge variant="destructive">{sub.suggestion}</Badge>
            </div>
            ))}
        </div>
        {anomalousSubscriptions.length > 0 && <Separator className="my-4"/>}
        <div>
            <h4 className="font-semibold text-sm mb-1">Overall Recommendation</h4>
            <p className="text-sm text-muted-foreground">{overallRecommendation}</p>
        </div>
      </CardContent>
    </Card>
  );
}
