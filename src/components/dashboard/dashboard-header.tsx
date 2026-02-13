import { Wallet } from 'lucide-react';

export default function DashboardHeader() {
  return (
    <header className="p-4 sm:p-6 lg:p-8 border-b">
      <div className="flex items-center gap-3">
        <div className="bg-primary text-primary-foreground p-2 rounded-lg">
          <Wallet className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-bold text-foreground font-headline tracking-tight">
          Watch your Wallet
        </h1>
      </div>
    </header>
  );
}
