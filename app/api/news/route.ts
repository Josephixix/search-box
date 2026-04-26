import { NextResponse } from 'next/server';
import { getNewsResponse } from '@/lib/news';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const response = await getNewsResponse({
    category: searchParams.get('category') || 'all',
    search: searchParams.get('search') || '',
    page: searchParams.get('page') || '1',
  });

  return NextResponse.json(response);
}
