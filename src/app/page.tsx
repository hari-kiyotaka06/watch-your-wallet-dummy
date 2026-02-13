'use client';

import { useState, useEffect, useMemo } from 'react';
import type { FinancialProfile, CalculatedMetrics, FinancialMonthData } from '@/lib/types';
import { initialData } from '@/lib/data';
import { calculateAllMetrics, getSmartRecommendations, forecastStress, getRiskLevel } from '@/lib/finance';
import { compareFinancialPerformance, type FinancialPerformanceComparisonOutput } from '@/ai/flows/financial-performance-comparison-flow';
import { explainFinancialRisk, type AiRiskExplanationOutput } from '@/ai/flows/ai-risk-explanation-flow';
import { subscriptionAnomalyDetector, type SubscriptionAnomalyDetectorOutput } from '@/ai/flows/subscription-anomaly-detector-flow';

import DashboardHeader from '@/components/dashboard/dashboard-header';
import SpendingForm from '@/components/dashboard/spending-form';
import PerformanceComparisonCard from '@/components/dashboard/performance-comparison-card';
import StressScoreMeter from '@/components/dashboard/stress-score-meter';
import SpendingPieChart from '@/components/dashboard/spending-pie-chart';
import KeyMetricsCard from '@/components/dashboard/key-metrics-card';
import SubscriptionAnomalyCard from '@/components/dashboard/subscription-anomaly-card';
import AiRiskExplanationCard from '@/components/dashboard/ai-risk-explanation-card';

type AnalysisState = {
  metrics: CalculatedMetrics;
  recommendations: ReturnType<typeof getSmartRecommendations>;
  performanceComparison: FinancialPerformanceComparisonOutput | null;
  subscriptionAnomalies: SubscriptionAnomalyDetectorOutput | null;
  riskExplanation: AiRiskExplanationOutput | null;
  stressForecast: ReturnType<typeof forecastStress>;
};

export default function Home() {
  const [profile, setProfile] = useState<FinancialProfile>(initialData);
  const [analysis, setAnalysis] = useState<AnalysisState | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const performAnalysis = async (currentProfile: FinancialProfile) => {
    setIsLoading(true);

    const metrics = calculateAllMetrics(currentProfile.currentMonthData);
    const recommendations = getSmartRecommendations(metrics.stressScore);
    const stressForecast = forecastStress(currentProfile.previousMonthData, currentProfile.currentMonthData);

    const [performanceComparison, subscriptionAnomalies, riskExplanation] = await Promise.all([
      compareFinancialPerformance({
        previousMonthData: currentProfile.previousMonthData,
        currentMonthData: currentProfile.currentMonthData,
      }),
      subscriptionAnomalyDetector({
        currentDate: new Date().toISOString(),
        currentMonthFinancialData: {
          monthlyIncome: currentProfile.currentMonthData.income,
          monthlyRent: currentProfile.currentMonthData.rent,
          monthlyFood: currentProfile.currentMonthData.food,
          monthlyTransport: currentProfile.currentMonthData.transport,
          monthlyEntertainment: currentProfile.currentMonthData.entertainment,
          monthlyEmi: currentProfile.currentMonthData.emi,
          monthlyCreditCardUsage: currentProfile.currentMonthData.creditCardUsage,
          monthlySavings: currentProfile.currentMonthData.savings,
          financialStressScore: metrics.stressScore,
        },
        subscriptions: currentProfile.subscriptions,
        futureFinancialStressForecast: stressForecast,
      }),
      explainFinancialRisk({
        financialStressScore: metrics.stressScore,
        debtToIncomeRatio: metrics.dti,
        expenseRatio: metrics.expenseRatio,
        savingsRate: metrics.savingsRate,
        monthlyIncome: currentProfile.currentMonthData.income,
        totalMonthlyExpenses: metrics.totalExpenses,
        totalMonthlyDebtPayments: metrics.totalDebt,
      }),
    ]);

    setAnalysis({
      metrics,
      recommendations,
      stressForecast,
      performanceComparison,
      subscriptionAnomalies,
      riskExplanation,
    });
    setIsLoading(false);
  };
  
  useEffect(() => {
    performAnalysis(profile);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFormSubmit = (data: FinancialMonthData) => {
    const newProfile: FinancialProfile = {
      ...profile,
      previousMonthData: profile.currentMonthData,
      currentMonthData: data,
    };
    setProfile(newProfile);
    performAnalysis(newProfile);
  };

  const riskLevel = useMemo(() => analysis ? getRiskLevel(analysis.metrics.stressScore) : 'Low', [analysis]);

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />
      <main className="p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 lg:gap-8">
          <div className="xl:col-span-4 flex flex-col gap-6 lg:gap-8">
            <SpendingForm 
              initialValues={profile.currentMonthData} 
              onSubmit={handleFormSubmit}
              isLoading={isLoading}
            />
            <PerformanceComparisonCard data={analysis?.performanceComparison} isLoading={isLoading} />
          </div>
          <div className="xl:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            <StressScoreMeter 
              score={analysis?.metrics.stressScore} 
              recommendations={analysis?.recommendations}
              isLoading={isLoading}
            />
            <SpendingPieChart data={profile.currentMonthData} isLoading={isLoading} />
            <KeyMetricsCard metrics={analysis?.metrics} isLoading={isLoading} />
            <SubscriptionAnomalyCard data={analysis?.subscriptionAnomalies} isLoading={isLoading} />
            <AiRiskExplanationCard data={analysis?.riskExplanation} isLoading={isLoading} />
          </div>
        </div>
      </main>
    </div>
  );
}
