import { NextRequest, NextResponse } from 'next/server';

const LARAVEL = process.env.LARAVEL_API_URL || 'http://localhost:8000';

// GET /api/proxy/orders/[id] → forward to Laravel
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const cookie = req.headers.get('cookie') || '';
  const laravelRes = await fetch(`${LARAVEL}/api/orders/${params.id}`, {
    headers: { Accept: 'application/json', Cookie: cookie },
  });
  const data = await laravelRes.json();
  return NextResponse.json(data, { status: laravelRes.status });
}
