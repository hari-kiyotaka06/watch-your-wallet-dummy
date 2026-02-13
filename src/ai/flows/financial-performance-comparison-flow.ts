'use server';
/**
 * @fileOverview A financial coach AI agent that compares current and previous month's financial performance,
 * highlighting improvements, declines, and providing motivating challenges.
 *
 * - compareFinancialPerformance - A function that handles the financial performance comparison process.
 * - FinancialPerformanceComparisonInput - The input type for the compareFinancialPerformance function.
 * - FinancialPerformanceComparisonOutput - The return type for the compareFinancialPerformance function.
 */

import { performanceComparisonAi as ai } from '@/ai/genkit';
import { z } from 'genkit';

const FinancialDataSchema = z.object({
  income: z.number().describe('Monthly income.').min(0),
  rent: z.number().describe('Monthly rent expense.').min(0),
  food: z.number().describe('Monthly food expense.').min(0),
  transport: z.number().describe('Monthly transport expense.').min(0),
  entertainment: z.number().describe('Monthly entertainment expense.').min(0),
  emi: z.number().describe('Monthly EMI payments.').min(0),
  creditCardUsage: z.number().describe('Monthly credit card usage.').min(0),
  savings: z.number().describe('Monthly savings.').min(0),
});

const FinancialPerformanceComparisonInputSchema = z.object({
  previousMonthData: FinancialDataSchema.describe("Financial data from the previous month."),
  currentMonthData: FinancialDataSchema.describe("Financial data from the current month."),
});
export type FinancialPerformanceComparisonInput = z.infer<typeof FinancialPerformanceComparisonInputSchema>;

const FinancialPerformanceComparisonOutputSchema = z.object({
  comparisonSummary: z.string().describe('An overall summary of the financial performance comparison.'),
  improvements: z.array(z.string()).describe('A list of areas where financial performance improved.'),
  declines: z.array(z.string()).describe('A list of areas where financial performance declined.'),
  challenges: z.array(z.string()).describe('A list of motivating challenges for the next month.'),
});
export type FinancialPerformanceComparisonOutput = z.infer<typeof FinancialPerformanceComparisonOutputSchema>;

export async function compareFinancialPerformance(input: FinancialPerformanceComparisonInput): Promise<FinancialPerformanceComparisonOutput> {
  return financialPerformanceComparisonFlow(input);
}

const financialCoachPrompt = ai.definePrompt({
  name: 'financialCoachPrompt',
  input: { schema: FinancialPerformanceComparisonInputSchema },
  output: { schema: FinancialPerformanceComparisonOutputSchema },
  prompt: `You are an encouraging and insightful financial coach. Your goal is to help the user understand their financial behavior and motivate them to improve.

Compare the user's current month's financial data with their previous month's data. Identify key improvements and declines in spending, income, and savings habits. Based on this comparison, provide motivating challenges for the upcoming month to help them achieve better financial health.

Previous Month's Data:
Income: {{{previousMonthData.income}}}
Rent: {{{previousMonthData.rent}}}
Food: {{{previousMonthData.food}}}
Transport: {{{previousMonthData.transport}}}
Entertainment: {{{previousMonthData.entertainment}}}
EMI: {{{previousMonthData.emi}}}
Credit Card Usage: {{{previousMonthData.creditCardUsage}}}
Savings: {{{previousMonthData.savings}}}

Current Month's Data:
Income: {{{currentMonthData.income}}}
Rent: {{{currentMonthData.rent}}}
Food: {{{currentMonthData.food}}}
Transport: {{{currentMonthData.transport}}}
Entertainment: {{{currentMonthData.entertainment}}}
EMI: {{{currentMonthData.emi}}}
Credit Card Usage: {{{currentMonthData.creditCardUsage}}}
Savings: {{{currentMonthData.savings}}}

Provide the comparison summary, a list of improvements, a list of declines, and a list of challenges. If no improvements or declines are found, state that.
`,
});

const financialPerformanceComparisonFlow = ai.defineFlow(
  {
    name: 'financialPerformanceComparisonFlow',
    inputSchema: FinancialPerformanceComparisonInputSchema,
    outputSchema: FinancialPerformanceComparisonOutputSchema,
  },
  async (input) => {
    const { output } = await financialCoachPrompt(input);
    return output!;
  }
);
