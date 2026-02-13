export type FinancialMonthData = {
  income: number;
  rent: number;
  food: number;
  transport: number;
  entertainment: number;
  emi: number;
  creditCardUsage: number;
  savings: number;
};

export type Subscription = {
  name: string;
  cost: number;
  renewalDate: string; // ISO 8601 string
};

export type FinancialProfile = {
  previousMonthData: FinancialMonthData;
  currentMonthData: FinancialMonthData;
  subscriptions: Subscription[];
};

export type CalculatedMetrics = {
  dti: number;
  expenseRatio: number;
  savingsRate: number;
  stressScore: number;
  totalExpenses: number;
  totalDebt: number;
};
