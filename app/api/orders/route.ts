import { NextRequest, NextResponse } from 'next/server';

const LARAVEL = process.env.LARAVEL_API_URL || 'http://localhost:8000';

// POST /api/proxy/orders → place order via Laravel (with session cookie forwarding)
export async function POST(req: NextRequest) {
  const cookie = req.headers.get('cookie') || '';
  const body = await req.json();

  const laravelRes = await fetch(`${LARAVEL}/api/orders`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Cookie': cookie,
    },
    body: JSON.stringify(body),
  });

  const data = await laravelRes.json();
  return NextResponse.json(data, { status: laravelRes.status });
}
