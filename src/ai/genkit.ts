import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/google-genai';

export const riskExplanationAi = genkit({
  plugins: [googleAI({apiKey: process.env.AI_RISK_EXPLANATION_API_KEY})],
  model: 'googleai/gemini-2.5-flash',
});

export const performanceComparisonAi = genkit({
  plugins: [googleAI({apiKey: process.env.FINANCIAL_PERFORMANCE_COMPARISON_API_KEY})],
  model: 'googleai/gemini-2.5-flash',
});

export const subscriptionAnomalyAi = genkit({
    plugins: [googleAI({apiKey: process.env.SUBSCRIPTION_ANOMALY_DETECTOR_API_KEY})],
    model: 'googleai/gemini-2.5-flash',
});
