'use client';

import { useFinancials } from '@/context/FinancialContext';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format } from 'date-fns';

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

export default function TransactionsPage() {
  const { profile } = useFinancials();

  return (
    <main className="p-4 sm:p-6 lg:p-8">
      <Card>
        <CardHeader>
          <CardTitle>Recurring Transactions</CardTitle>
          <CardDescription>This list shows your recurring subscriptions.</CardDescription>
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Subscription</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Next Renewal</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {profile.subscriptions.map((sub) => (
                        <TableRow key={sub.name}>
                            <TableCell className="font-medium">{sub.name}</TableCell>
                            <TableCell>{currencyFormatter.format(sub.cost)}</TableCell>
                            <TableCell>{format(new Date(sub.renewalDate), 'PPP')}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </CardContent>
      </Card>
    </main>
  );
}
