'use server';
/**
 * @fileOverview This file implements a Genkit flow to detect anomalous subscriptions.
 *
 * - subscriptionAnomalyDetector - A function that handles the subscription anomaly detection process.
 * - SubscriptionAnomalyDetectorInput - The input type for the subscriptionAnomalyDetector function.
 * - SubscriptionAnomalyDetectorOutput - The return type for the subscriptionAnomalyDetector function.
 */

import {subscriptionAnomalyAi as ai} from '@/ai/genkit';
import {z} from 'genkit';

const SubscriptionInputSchema = z.object({
  name: z.string().describe('The name of the subscription.'),
  cost: z.number().describe('The monthly or annual cost of the subscription.'),
  renewalDate: z.string().datetime().describe('The renewal date of the subscription in ISO 8601 format.'),
});

const SubscriptionAnomalyDetectorInputSchema = z.object({
  currentDate: z.string().datetime().describe('The current date in ISO 8601 format.'),
  currentMonthFinancialData: z.object({
    monthlyIncome: z.number().describe('User\'s monthly income.'),
    monthlyRent: z.number().describe('User\'s monthly rent expense.'),
    monthlyFood: z.number().describe('User\'s monthly food expense.'),
    monthlyTransport: z.number().describe('User\'s monthly transport expense.'),
    monthlyEntertainment: z.number().describe('User\'s monthly entertainment expense.'),
    monthlyEmi: z.number().describe('User\'s monthly EMI payments.'),
    monthlyCreditCardUsage: z.number().describe('User\'s monthly credit card usage.'),
    monthlySavings: z.number().describe('User\'s monthly savings.'),
    financialStressScore: z.number().min(0).max(100).describe('Current financial stress score (0-100).'),
  }).describe('Financial data for the current month.'),
  subscriptions: z.array(SubscriptionInputSchema).describe('A list of user\'s active subscriptions.'),
  futureFinancialStressForecast: z.object({
    forecastedScore30Days: z.number().min(0).max(100).describe('Predicted financial stress score in 30 days (0-100).'),
    forecastedScore45Days: z.number().min(0).max(100).describe('Predicted financial stress score in 45 days (0-100).'),
    reasonsForForecast: z.string().describe('Explanation for the financial stress forecast.'),
  }).describe('Forecasted financial stress for the near future.'),
});
export type SubscriptionAnomalyDetectorInput = z.infer<typeof SubscriptionAnomalyDetectorInputSchema>;

const AnomalousSubscriptionOutputSchema = z.object({
  name: z.string().describe('The name of the flagged subscription.'),
  cost: z.number().describe('The cost of the flagged subscription.'),
  renewalDate: z.string().describe('The renewal date of the flagged subscription.'),
  reason: z.string().describe('Why this subscription is considered anomalous and flagged.'),
  suggestion: z.string().describe('A suggestion for the user regarding this subscription (e.g., "Consider cancellation", "Negotiate", "Review usage").'),
});

const SubscriptionAnomalyDetectorOutputSchema = z.object({
  anomalousSubscriptions: z.array(AnomalousSubscriptionOutputSchema).describe('A list of subscriptions identified as anomalous.'),
  overallRecommendation: z.string().describe('Overall recommendation regarding subscriptions and financial management during high-stress periods.'),
});
export type SubscriptionAnomalyDetectorOutput = z.infer<typeof SubscriptionAnomalyDetectorOutputSchema>;

export async function subscriptionAnomalyDetector(input: SubscriptionAnomalyDetectorInput): Promise<SubscriptionAnomalyDetectorOutput> {
  return subscriptionAnomalyDetectorFlow(input);
}

const prompt = ai.definePrompt({
  name: 'subscriptionAnomalyDetectorPrompt',
  input: {schema: SubscriptionAnomalyDetectorInputSchema},
  output: {schema: SubscriptionAnomalyDetectorOutputSchema},
  prompt: `You are an AI financial assistant specializing in helping users manage subscriptions during high-stress financial periods. Your goal is to identify and flag subscriptions that are set to renew during times of high financial stress, either currently or in the near future (within the next 30-45 days), and provide actionable suggestions.\n\nHere is the user\'s current financial situation as of {{{currentDate}}}:\n- Monthly Income: {{{currentMonthFinancialData.monthlyIncome}}}\n- Monthly Rent: {{{currentMonthFinancialData.monthlyRent}}}\n- Monthly Food: {{{currentMonthFinancialData.monthlyFood}}}\n- Monthly Transport: {{{currentMonthFinancialData.monthlyTransport}}}\n- Monthly Entertainment: {{{currentMonthFinancialData.monthlyEntertainment}}}\n- Monthly EMI: {{{currentMonthFinancialData.monthlyEmi}}}\n- Monthly Credit Card Usage: {{{currentMonthFinancialData.monthlyCreditCardUsage}}}\n- Monthly Savings: {{{currentMonthFinancialData.monthlySavings}}}\n- Current Financial Stress Score: {{{currentMonthFinancialData.financialStressScore}}}/100\n\nHere is the forecasted financial stress for the upcoming 30-45 days:\n- Forecasted Score in 30 days: {{{futureFinancialStressForecast.forecastedScore30Days}}}/100\n- Forecasted Score in 45 days: {{{futureFinancialStressForecast.forecastedScore45Days}}}/100\n- Reasons for this forecast: {{{futureFinancialStressForecast.reasonsForForecast}}}\n\nHere is a list of the user\'s active subscriptions:\n{{#if subscriptions}}\n{{#each subscriptions}}\n- Name: {{{this.name}}}, Cost: {{{this.cost}}}, Renewal Date: {{{this.renewalDate}}}\n{{/each}}\n{{else}}\nNo active subscriptions provided.\n{{/if}}\n\nBased on the provided financial data, current stress score, and future stress forecast, carefully analyze the subscriptions.\nIdentify any subscriptions that are due to renew within the next 45 days where either the current financial stress score or the forecasted stress score (in 30 or 45 days) indicates a high-stress period (e.g., scores above 60/100, or significantly higher than current financial stress score).\nFor each identified anomalous subscription, provide a clear reason for flagging it and a specific suggestion, such as "Consider cancellation" or "Review usage due to high forecasted stress."\n\nFinally, provide an overall recommendation for managing subscriptions during these financial periods.`
});

const subscriptionAnomalyDetectorFlow = ai.defineFlow(
  {
    name: 'subscriptionAnomalyDetectorFlow',
    inputSchema: SubscriptionAnomalyDetectorInputSchema,
    outputSchema: SubscriptionAnomalyDetectorOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
