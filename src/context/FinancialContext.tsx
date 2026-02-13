'use client';

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import type { FinancialProfile, CalculatedMetrics, FinancialMonthData } from '@/lib/types';
import { initialData } from '@/lib/data';
import { calculateAllMetrics, getSmartRecommendations, forecastStress } from '@/lib/finance';
import { compareFinancialPerformance, type FinancialPerformanceComparisonOutput } from '@/ai/flows/financial-performance-comparison-flow';
import { explainFinancialRisk, type AiRiskExplanationOutput } from '@/ai/flows/ai-risk-explanation-flow';
import { subscriptionAnomalyDetector, type SubscriptionAnomalyDetectorOutput } from '@/ai/flows/subscription-anomaly-detector-flow';

type AnalysisState = {
  metrics: CalculatedMetrics;
  recommendations: ReturnType<typeof getSmartRecommendations>;
  performanceComparison: FinancialPerformanceComparisonOutput | null;
  subscriptionAnomalies: SubscriptionAnomalyDetectorOutput | null;
  riskExplanation: AiRiskExplanationOutput | null;
  stressForecast: ReturnType<typeof forecastStress>;
};

interface FinancialContextType {
  profile: FinancialProfile;
  analysis: AnalysisState | null;
  isLoading: boolean;
  handleFormSubmit: (data: FinancialMonthData) => void;
}

const FinancialContext = createContext<FinancialContextType | undefined>(undefined);

export function FinancialProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<FinancialProfile>(initialData);
  const [analysis, setAnalysis] = useState<AnalysisState | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const runAnalysis = useCallback(async (currentProfile: FinancialProfile) => {
    if (!currentProfile) return;
    setIsLoading(true);
    try {
      const metrics = calculateAllMetrics(currentProfile.currentMonthData);
      const recommendations = getSmartRecommendations(metrics.stressScore);
      const stressForecast = forecastStress(currentProfile.previousMonthData, currentProfile.currentMonthData);

      const results = await Promise.allSettled([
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

      const performanceComparison = results[0].status === 'fulfilled' ? results[0].value as FinancialPerformanceComparisonOutput : null;
      const subscriptionAnomalies = results[1].status === 'fulfilled' ? results[1].value as SubscriptionAnomalyDetectorOutput : null;
      const riskExplanation = results[2].status === 'fulfilled' ? results[2].value as AiRiskExplanationOutput : null;
      
      results.forEach((result, index) => {
        if (result.status === 'rejected') {
          console.error(`AI analysis service ${index} failed:`, result.reason);
        }
      });

      setAnalysis({
        metrics,
        recommendations,
        stressForecast,
        performanceComparison,
        subscriptionAnomalies,
        riskExplanation,
      });
    } catch (error) {
      console.error("Failed to perform financial analysis:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Run analysis only on initial mount
  useEffect(() => {
    runAnalysis(profile);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFormSubmit = useCallback((data: FinancialMonthData) => {
    setProfile(prevProfile => {
      const newProfile = {
        ...prevProfile,
        previousMonthData: prevProfile.currentMonthData,
        currentMonthData: data,
      };
      // Run analysis on the newly created profile data
      runAnalysis(newProfile);
      return newProfile;
    });
  }, [runAnalysis]);

  const value = {
    profile,
    analysis,
    isLoading,
    handleFormSubmit,
  };

  return <FinancialContext.Provider value={value}>{children}</FinancialContext.Provider>;
}

export function useFinancials() {
  const context = useContext(FinancialContext);
  if (context === undefined) {
    throw new Error('useFinancials must be used within a FinancialProvider');
  }
  return context;
}
