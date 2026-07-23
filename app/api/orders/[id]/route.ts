import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

const LARAVEL = process.env.LARAVEL_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } | Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await Promise.resolve(params);
    const id = resolvedParams.id;
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;
    const cookie = req.headers.get('cookie') || '';

    const headers: Record<string, string> = {
      'Accept': 'application/json',
    };
    if (cookie) headers['Cookie'] = cookie;
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const laravelRes = await fetch(`${LARAVEL}/api/orders/${id}`, {
      method: 'GET',
      headers,
    });

    const data = await laravelRes.json();
    return NextResponse.json(data, { status: laravelRes.status });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch order details' }, { status: 500 });
  }
}
