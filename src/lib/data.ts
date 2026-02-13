import type { FinancialProfile } from './types';

// Get a date string for today + X days
const getFutureDate = (days: number): string => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
};

export const initialData: FinancialProfile = {
  previousMonthData: {
    income: 5000,
    rent: 1200,
    food: 400,
    transport: 200,
    entertainment: 250,
    emi: 500,
    creditCardUsage: 300,
    savings: 1000,
  },
  currentMonthData: {
    income: 5200,
    rent: 1200,
    food: 500,
    transport: 250,
    entertainment: 350,
    emi: 500,
    creditCardUsage: 400,
    savings: 800,
  },
  subscriptions: [
    { name: 'Netflix', cost: 15.99, renewalDate: getFutureDate(10) },
    { name: 'Spotify', cost: 9.99, renewalDate: getFutureDate(20) },
    { name: 'Cloud Storage', cost: 5.00, renewalDate: getFutureDate(35) },
    { name: 'Gym Membership', cost: 40.00, renewalDate: getFutureDate(40) },
  ],
};
