'use server';
/**
 * @fileOverview This file implements a Genkit flow for generating a detailed AI-driven explanation of a user's financial risk.
 *
 * - explainFinancialRisk - A function that handles the generation of the financial risk explanation.
 * - AiRiskExplanationInput - The input type for the explainFinancialRisk function.
 * - AiRiskExplanationOutput - The return type for the explainFinancialRisk function.
 */

import {riskExplanationAi as ai} from '@/ai/genkit';
import {z} from 'genkit';

const AiRiskExplanationInputSchema = z.object({
  financialStressScore: z.number().describe('The calculated financial stress score.'),
  debtToIncomeRatio: z.number().describe('The debt-to-income ratio as a percentage (e.g., 35 for 35%).'),
  expenseRatio: z.number().describe('The expense ratio as a percentage (e.g., 70 for 70%).'),
  savingsRate: z.number().describe('The savings rate as a percentage (e.g., 10 for 10%).'),
  monthlyIncome: z.number().describe('The user\u0027s total monthly income.'),
  totalMonthlyExpenses: z.number().describe('The user\u0027s total monthly expenses.'),
  totalMonthlyDebtPayments: z.number().describe('The user\u0027s total monthly debt payments.'),
});
export type AiRiskExplanationInput = z.infer<typeof AiRiskExplanationInputSchema>;

const AiRiskExplanationOutputSchema = z.object({
  riskLevel: z.enum(['Low', 'Moderate', 'High', 'Very High']).describe('The predicted financial risk level inferred from the provided metrics.'),
  reasons: z.string().describe('A detailed explanation of why this risk level was determined, citing specific financial metrics and their implications.'),
  consequences: z.string().describe('Potential negative outcomes if the financial situation is not addressed, phrased in a clear and understandable manner.'),
  recommendations: z.string().describe('Concrete, actionable advice and preventive measures to improve the financial situation, tailored to the identified risks.'),
});
export type AiRiskExplanationOutput = z.infer<typeof AiRiskExplanationOutputSchema>;

export async function explainFinancialRisk(input: AiRiskExplanationInput): Promise<AiRiskExplanationOutput> {
  return aiRiskExplanationFlow(input);
}

const aiRiskExplanationPrompt = ai.definePrompt({
  name: 'aiRiskExplanationPrompt',
  input: {schema: AiRiskExplanationInputSchema},
  output: {schema: AiRiskExplanationOutputSchema},
  prompt: `You are an expert financial advisor specializing in personal finance and risk assessment. Your task is to analyze the provided financial metrics and provide a clear, empathetic, and actionable explanation of the user's financial risk level.

Based on the following financial information, please identify the risk level (Low, Moderate, High, or Very High) and provide a comprehensive explanation in a structured JSON format.

Financial Metrics:
- Financial Stress Score: {{{financialStressScore}}}
- Debt-to-Income Ratio (DTI): {{{debtToIncomeRatio}}}%
- Expense Ratio: {{{expenseRatio}}}%
- Savings Rate: {{{savingsRate}}}%
- Monthly Income: $ {{{monthlyIncome}}}
- Total Monthly Expenses: $ {{{totalMonthlyExpenses}}}
- Total Monthly Debt Payments: $ {{{totalMonthlyDebtPayments}}}

In your explanation, cover the following:
1.  **Risk Level**: Categorize the financial risk (Low, Moderate, High, Very High) based on the provided scores and ratios.
2.  **Reasons**: Clearly explain why this risk level is predicted, referencing specific financial metrics (e.g., DTI, Expense Ratio, Savings Rate) and their implications.
3.  **Consequences**: Detail the potential negative outcomes or challenges the user might face if their current financial trajectory continues without intervention.
4.  **Recommendations**: Offer concrete, actionable, and preventive recommendations tailored to the identified risks. Focus on practical steps the user can take to improve their financial health.

Ensure the tone is informative yet supportive, avoiding overly technical jargon where possible, and maintaining a focus on empowering the user to take informed action.`,
});

const aiRiskExplanationFlow = ai.defineFlow(
  {
    name: 'aiRiskExplanationFlow',
    inputSchema: AiRiskExplanationInputSchema,
    outputSchema: AiRiskExplanationOutputSchema,
  },
  async (input) => {
    const {output} = await aiRiskExplanationPrompt(input);
    return output!;
  }
);
