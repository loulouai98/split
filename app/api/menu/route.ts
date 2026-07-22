import { NextRequest, NextResponse } from 'next/server';

const LARAVEL = process.env.LARAVEL_API_URL || 'http://localhost:8000';

export async function GET() {
  const res = await fetch(`${LARAVEL}/api/menu`, {
    headers: { Accept: 'application/json' },
    next: { revalidate: 60 },
  });
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
