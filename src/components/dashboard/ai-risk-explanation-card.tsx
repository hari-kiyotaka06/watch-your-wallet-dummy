'use client';

import { Lightbulb } from 'lucide-react';
import type { AiRiskExplanationOutput } from '@/ai/flows/ai-risk-explanation-flow';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { getRiskLevel, riskStyles } from '@/lib/finance';

interface AiRiskExplanationCardProps {
  data: AiRiskExplanationOutput | null;
  isLoading: boolean;
}

export default function AiRiskExplanationCard({ data, isLoading }: AiRiskExplanationCardProps) {
  if (isLoading) {
    return (
      <Card className="h-full">
        <CardHeader>
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-10 w-full" />
        </CardContent>
        <CardFooter>
          <Skeleton className="h-10 w-24" />
        </CardFooter>
      </Card>
    );
  }

  if (!data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2">
            <Lightbulb className="text-accent" />
            AI Risk Analysis
          </CardTitle>
          <CardDescription>No data available to explain risk.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const { riskLevel, reasons, consequences, recommendations } = data;
  const genericRiskLevel = getRiskLevel(0, riskLevel);
  const styles = riskStyles[genericRiskLevel];

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
          <Lightbulb className="text-accent" />
          AI Risk Analysis
        </CardTitle>
        <CardDescription>An AI-powered breakdown of your financial standing.</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        <div className="flex items-center gap-2 mb-4">
          <p className="text-sm text-muted-foreground">Predicted Risk Level:</p>
          <Badge variant="outline" className={cn('text-base', styles.textColor, styles.borderColor)}>
            {riskLevel}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground italic line-clamp-2">{reasons}</p>
      </CardContent>
      <CardFooter>
        <Dialog>
          <DialogTrigger asChild>
            <Button>Read Full Analysis</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[625px]">
            <DialogHeader>
              <DialogTitle className="font-headline flex items-center gap-2">
                <Lightbulb className="text-accent" />
                AI-Powered Financial Risk Analysis
              </DialogTitle>
              <DialogDescription className="flex items-center gap-2">
                Your predicted risk level is{' '}
                <Badge variant="outline" className={cn(styles.textColor, styles.borderColor)}>
                  {riskLevel}
                </Badge>
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4 text-sm max-h-[60vh] overflow-y-auto pr-4">
              <div>
                <h3 className="font-semibold mb-2 text-foreground">Why this prediction?</h3>
                <p className="text-muted-foreground">{reasons}</p>
              </div>
              <div>
                <h3 className="font-semibold mb-2 text-foreground">Potential Consequences</h3>
                <p className="text-muted-foreground">{consequences}</p>
              </div>
              <div>
                <h3 className="font-semibold mb-2 text-foreground">Preventive Recommendations</h3>
                <p className="text-muted-foreground">{recommendations}</p>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </CardFooter>
    </Card>
  );
}
