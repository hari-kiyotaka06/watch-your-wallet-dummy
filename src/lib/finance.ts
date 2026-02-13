import type { FinancialMonthData } from './types';

export function calculateAllMetrics(data: FinancialMonthData) {
  const { income, rent, food, transport, entertainment, emi, creditCardUsage, savings } = data;

  const totalDebt = emi + creditCardUsage;
  const totalExpenses = rent + food + transport + entertainment + emi + creditCardUsage;

  const dti = income > 0 ? (totalDebt / income) * 100 : 0;
  const expenseRatio = income > 0 ? (totalExpenses / income) * 100 : 0;
  const savingsRate = income > 0 ? (savings / income) * 100 : 0;

  // Weighted formula for stress score
  const weightedSum = (dti * 0.5) + (expenseRatio * 0.3) - (savingsRate * 0.2);
  
  // Normalize to a 0-100 scale. Base range is approx -20 to 80.
  const stressScore = Math.max(0, Math.min(100, weightedSum + 20));

  return { dti, expenseRatio, savingsRate, stressScore, totalExpenses, totalDebt };
}

export type RiskLevel = 'Low' | 'Moderate' | 'High' | 'Very High';

export function getRiskLevel(score?: number, textualRiskLevel?: string): RiskLevel {
    if (textualRiskLevel) {
        if (textualRiskLevel.toLowerCase().includes('very high')) return 'Very High';
        if (textualRiskLevel.toLowerCase().includes('high')) return 'High';
        if (textualRiskLevel.toLowerCase().includes('moderate')) return 'Moderate';
    }
    if (score === undefined) return 'Low';
    if (score >= 80) return 'Very High';
    if (score >= 60) return 'High';
    if (score >= 40) return 'Moderate';
    return 'Low';
}

export const riskStyles = {
    Low: { rawColor: 'hsl(var(--chart-2))', fillColor: 'fill-green-500', textColor: 'text-green-600', borderColor: 'border-green-500/50' },
    Moderate: { rawColor: '#f59e0b', fillColor: 'fill-yellow-500', textColor: 'text-yellow-600', borderColor: 'border-yellow-500/50' },
    High: { rawColor: '#ef4444', fillColor: 'fill-red-500', textColor: 'text-red-600', borderColor: 'border-red-500/50' },
    'Very High': { rawColor: '#b91c1c', fillColor: 'fill-red-700', textColor: 'text-red-800', borderColor: 'border-red-700/50' },
};


export function getSmartRecommendations(score: number) {
  const riskLevel = getRiskLevel(score);

  switch (riskLevel) {
    case 'Low':
      return {
        riskLevel,
        title: 'Healthy Habits',
        text: 'You\'re doing great! Keep up with regular budget reviews and savings goals.'
      };
    case 'Moderate':
      return {
        riskLevel,
        title: 'Time for a Review',
        text: 'Consider reviewing your expenses or exploring EMI restructuring to lower your DTI.'
      };
    case 'High':
    case 'Very High':
      return {
        riskLevel,
        title: 'Action Recommended',
        text: 'High stress detected. Consider debt consolidation or seeking financial counseling.'
      };
    default:
        return {
            riskLevel: 'Low',
            title: 'Healthy Habits',
            text: 'You\'re doing great! Keep up with regular budget reviews and savings goals.'
          };
  }
}

export function forecastStress(prevData: FinancialMonthData, currentData: FinancialMonthData) {
    // Simple linear trend projection for forecasting.
    const incomeTrend = currentData.income - prevData.income;
    const expensesTrend = (calculateAllMetrics(currentData).totalExpenses) - (calculateAllMetrics(prevData).totalExpenses);

    const forecastedMonthData30 = { ...currentData, income: currentData.income + incomeTrend, rent: currentData.rent + (expensesTrend/5) };
    const forecastedMonthData45 = { ...currentData, income: currentData.income + incomeTrend * 1.5, rent: currentData.rent + (expensesTrend/5)*1.5 };

    const forecastedScore30Days = calculateAllMetrics(forecastedMonthData30).stressScore;
    const forecastedScore45Days = calculateAllMetrics(forecastedMonthData45).stressScore;

    const reasonsForForecast = `Based on recent trends, your income shows a ${incomeTrend >= 0 ? 'positive' : 'negative'} trajectory, while your expenses are ${expensesTrend >= 0 ? 'increasing' : 'decreasing'}. This projects a change in your financial stress.`;

    return {
        forecastedScore30Days,
        forecastedScore45Days,
        reasonsForForecast,
    }
}
