'use client';

import { useFinancials } from '@/context/FinancialContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from '@/components/ui/skeleton';
import { FinancialMonthData } from '@/lib/types';
import { cn } from '@/lib/utils';

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const ReportRow = ({ category, current, previous }: { category: string, current: number, previous: number }) => {
  const difference = current - previous;
  const isImprovement = ['Income', 'Savings'].includes(category) ? difference > 0 : difference < 0;
  const isDecline = ['Income', 'Savings'].includes(category) ? difference < 0 : difference > 0;

  return (
    <TableRow>
      <TableCell className="font-medium">{category}</TableCell>
      <TableCell>{currencyFormatter.format(previous)}</TableCell>
      <TableCell>{currencyFormatter.format(current)}</TableCell>
      <TableCell className={cn(
        'font-medium',
        isImprovement && 'text-green-600',
        isDecline && 'text-red-600'
      )}>
        {difference !== 0 ? `${difference > 0 ? '+' : ''}${currencyFormatter.format(difference)}` : '-'}
      </TableCell>
    </TableRow>
  );
};

const ReportTable = ({ data, period }: { data: FinancialMonthData, period: string }) => {
  const categories = Object.keys(data) as Array<keyof FinancialMonthData>;
  return (
    <div>
        <h3 className="text-lg font-semibold mb-2 font-headline">{period}</h3>
        <Card>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Category</TableHead>
                        <TableHead>Amount</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                {categories.map((key) => (
                    <TableRow key={key}>
                        <TableCell className="font-medium capitalize">{key.replace(/([A-Z])/g, ' $1')}</TableCell>
                        <TableCell>{currencyFormatter.format(data[key])}</TableCell>
                    </TableRow>
                ))}
                </TableBody>
            </Table>
        </Card>
    </div>
  );
}


export default function ReportsPage() {
  const { profile, isLoading } = useFinancials();
  const { currentMonthData, previousMonthData } = profile;

  const categories: Array<keyof FinancialMonthData> = [
    'income',
    'savings',
    'rent',
    'food',
    'transport',
    'entertainment',
    'emi',
    'creditCardUsage',
  ];

  if (isLoading && !profile.currentMonthData) {
      return (
        <main className="p-4 sm:p-6 lg:p-8">
            <div className="flex flex-col gap-6 lg:gap-8">
                <Skeleton className="h-12 w-1/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-[400px] w-full" />
            </div>
        </main>
      )
  }

  return (
    <main className="p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col gap-6 lg:gap-8">
            <div>
                <CardTitle className="font-headline mb-1">Monthly Comparison Report</CardTitle>
                <CardDescription>
                    Here's a detailed comparison of your financial data between the current and previous months.
                </CardDescription>
            </div>
            <Card>
                <Table>
                    <TableHeader>
                        <TableRow>
                        <TableHead className="w-[200px]">Category</TableHead>
                        <TableHead>Previous Month</TableHead>
                        <TableHead>Current Month</TableHead>
                        <TableHead>Change</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {categories.map((cat) => (
                            <ReportRow 
                                key={cat}
                                category={cat.charAt(0).toUpperCase() + cat.slice(1).replace(/([A-Z])/g, ' $1')} 
                                current={currentMonthData[cat]} 
                                previous={previousMonthData[cat]} 
                            />
                        ))}
                    </TableBody>
                </Table>
            </Card>
        </div>
    </main>
  );
}
