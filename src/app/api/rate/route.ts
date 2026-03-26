import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const from = searchParams.get('from') || 'USD';
  const to = searchParams.get('to') || 'USD';
  const date = searchParams.get('date'); // yyyy-MM-dd

  if (!date) {
    return NextResponse.json({ error: 'Missing date parameter' }, { status: 400 });
  }

  if (from === to) {
    return NextResponse.json({ rate: 1, currency: to });
  }

  const supabase = getSupabase();

  // Check cache first
  if (supabase) {
    try {
      const { data: cached } = await supabase
        .from('rate_cache')
        .select('rate')
        .eq('date', date)
        .eq('from_currency', from)
        .eq('to_currency', to)
        .single();

      if (cached) {
        return NextResponse.json({ rate: Number(cached.rate), currency: to });
      }
    } catch {
      // Cache miss — continue to API
    }
  }

  // Fetch from Frankfurter
  try {
    const res = await fetch(
      `https://api.frankfurter.app/${date}?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`
    );

    if (!res.ok) {
      return NextResponse.json({ rate: 1, currency: 'USD', fallback: true });
    }

    const data = await res.json();
    const rate = data?.rates?.[to];

    if (rate == null) {
      return NextResponse.json({ rate: 1, currency: 'USD', fallback: true });
    }

    // Cache the result
    if (supabase) {
      try {
        await supabase.from('rate_cache').upsert({
          date,
          from_currency: from,
          to_currency: to,
          rate,
        });
      } catch {
        // Cache write failed — non-critical
      }
    }

    return NextResponse.json({ rate, currency: to });
  } catch {
    return NextResponse.json({ rate: 1, currency: 'USD', fallback: true });
  }
}
