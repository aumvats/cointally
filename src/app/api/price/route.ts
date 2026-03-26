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
  const coin = searchParams.get('coin');
  const date = searchParams.get('date'); // dd-mm-yyyy

  if (!coin || !date) {
    return NextResponse.json({ error: 'Missing coin or date parameter' }, { status: 400 });
  }

  const supabase = getSupabase();

  // Check cache first
  if (supabase) {
    try {
      const { data: cached } = await supabase
        .from('price_cache')
        .select('price_usd')
        .eq('coin_id', coin)
        .eq('date', date)
        .single();

      if (cached) {
        return NextResponse.json({ price_usd: Number(cached.price_usd) });
      }
    } catch {
      // Cache miss — continue to API
    }
  }

  // Fetch from CoinGecko
  try {
    const res = await fetch(
      `https://api.coingecko.com/api/v3/coins/${encodeURIComponent(coin)}/history?date=${encodeURIComponent(date)}&localization=false`,
      { next: { revalidate: 0 } }
    );

    if (!res.ok) {
      return NextResponse.json({ error: 'price_unavailable' }, { status: 502 });
    }

    const data = await res.json();
    const priceUsd = data?.market_data?.current_price?.usd;

    if (priceUsd == null) {
      return NextResponse.json({ error: 'price_unavailable' }, { status: 404 });
    }

    // Cache the result
    if (supabase) {
      try {
        await supabase.from('price_cache').upsert({
          coin_id: coin,
          date,
          price_usd: priceUsd,
        });
      } catch {
        // Cache write failed — non-critical
      }
    }

    return NextResponse.json({ price_usd: priceUsd });
  } catch {
    return NextResponse.json({ error: 'price_unavailable' }, { status: 502 });
  }
}
