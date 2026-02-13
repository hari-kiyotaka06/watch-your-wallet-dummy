'use client';

import { useFinancials } from '@/context/FinancialContext';

import SpendingForm from '@/components/dashboard/spending-form';
import StressScoreMeter from '@/components/dashboard/stress-score-meter';
import SpendingPieChart from '@/components/dashboard/spending-pie-chart';
import KeyMetricsCard from '@/components/dashboard/key-metrics-card';

export default function DashboardPage() {
  const { profile, analysis, isLoading, handleFormSubmit } = useFinancials();

  return (
    <main className="p-4 sm:p-6 lg:p-8">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 lg:gap-8">
        <div className="xl:col-span-4 flex flex-col gap-6 lg:gap-8">
          <SpendingForm 
            initialValues={profile.currentMonthData} 
            onSubmit={handleFormSubmit}
            isLoading={isLoading}
          />
        </div>
        <div className="xl:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          <StressScoreMeter 
            score={analysis?.metrics.stressScore} 
            recommendations={analysis?.recommendations}
            isLoading={isLoading}
          />
          <SpendingPieChart data={profile.currentMonthData} isLoading={isLoading} />
          <KeyMetricsCard metrics={analysis?.metrics} isLoading={isLoading} />
        </div>
      </div>
    </main>
  );
}
