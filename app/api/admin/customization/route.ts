import { NextRequest, NextResponse } from 'next/server';

const LARAVEL = process.env.LARAVEL_API_URL || 'http://localhost:8000';

export async function GET(req: NextRequest) {
  const cookie = req.headers.get('cookie') || '';
  const res = await fetch(`${LARAVEL}/api/admin/customization`, {
    headers: { Accept: 'application/json', Cookie: cookie },
  });
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
