import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const getClient = () =>
  new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    baseURL: 'https://api.deepseek.com/v1',
  });

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();
    if (!prompt) return NextResponse.json({ error: 'No prompt provided' }, { status: 400 });

    const client = getClient();
    const completion = await client.chat.completions.create({
      model: 'deepseek-chat',
      messages: [
        {
          role: 'system',
          content: `You are an expert project risk manager. Analyze the described project and generate a comprehensive risk assessment including:
1. Risk Identification: 5-10 specific risks across categories (Technical, Resource, External, Schedule, Budget)
2. Risk Scoring: Probability (Low/Medium/High) × Impact (Low/Medium/High/Critical) matrix
3. Mitigation Strategies: Concrete actions to reduce probability and/or impact
4. Contingency Plans: Fallback actions if mitigation fails
5. Risk Owner: Suggested role/person responsible for each risk
6. Monitoring Indicators: How to track if risk is materializing

Format as a structured risk register with clear categories.`,
        },
        { role: 'user', content: prompt },
      ],
      temperature: 0.5,
    });

    return NextResponse.json({ output: completion.choices[0].message.content });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
