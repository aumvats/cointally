import { NextResponse } from 'next/server';
import { TOP_20_COINS } from '@/lib/utils/coins';

export async function GET() {
  return NextResponse.json(TOP_20_COINS);
}
