import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

interface CategorizeRequest {
  transactions: { description: string; amount: number }[];
  entityType: 'business' | 'rental';
  apiKey: string;
}

const SCHEDULE_C_CATEGORIES = `Line 1: Gross receipts or sales, Line 8: Advertising, Line 9: Car and truck expenses, Line 10: Commissions and fees, Line 11: Contract labor, Line 15: Insurance, Line 17: Legal and professional services, Line 18: Office expense, Line 20b: Rent, Line 21: Repairs and maintenance, Line 22: Supplies, Line 23: Taxes and licenses, Line 24a: Travel, Line 24b: Deductible meals, Line 25: Utilities, Line 26: Wages, Line 27: Other expenses`;

const SCHEDULE_E_CATEGORIES = `Line 3: Rents received, Line 5: Advertising, Line 7: Cleaning and maintenance, Line 9: Insurance, Line 10: Legal and professional fees, Line 11: Management fees, Line 12: Mortgage interest, Line 14: Repairs, Line 15: Supplies, Line 16: Taxes, Line 17: Utilities, Line 19: Other`;

export async function POST(request: NextRequest) {
  try {
    const body: CategorizeRequest = await request.json();
    const { transactions, entityType, apiKey } = body;

    if (!apiKey || !transactions?.length) {
      return NextResponse.json({ error: 'Missing API key or transactions' }, { status: 400 });
    }

    if (transactions.length > 100) {
      return NextResponse.json({ error: 'Maximum 100 transactions per request' }, { status: 400 });
    }

    const categories = entityType === 'business' ? SCHEDULE_C_CATEGORIES : SCHEDULE_E_CATEGORIES;
    const schedule = entityType === 'business' ? 'Schedule C' : 'Schedule E';

    const txnList = transactions
      .map((t, i) => `${i + 1}. "${t.description}" — ${t.amount >= 0 ? 'income' : 'expense'} $${Math.abs(t.amount).toFixed(2)}`)
      .join('\n');

    const prompt = `You are a bookkeeper categorizing bank transactions for IRS ${schedule}.

Available categories:
${categories}

Transactions to categorize:
${txnList}

For each transaction, respond with ONLY the line number and category in this exact format, one per line:
1. Line X: Category name
2. Line X: Category name

Be accurate. Income goes to the income line. Expenses go to the most specific matching expense line. If unsure, use the "Other" line.`;

    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 2048,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      const msg = err?.error?.message || `API error ${res.status}`;
      return NextResponse.json({ error: msg }, { status: res.status });
    }

    const data = await res.json();
    const responseText = data.content?.[0]?.text || '';

    // Parse response lines: "1. Line 8: Advertising"
    const results: Record<number, string> = {};
    for (const line of responseText.split('\n')) {
      const m = line.match(/^(\d+)\.\s*(Line .+)/);
      if (m) {
        const idx = parseInt(m[1]) - 1;
        results[idx] = m[2].trim();
      }
    }

    return NextResponse.json({ results });
  } catch (err: unknown) {
    console.error('Categorize error:', err);
    return NextResponse.json({ error: 'Categorization failed' }, { status: 500 });
  }
}
