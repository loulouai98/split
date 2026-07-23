import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

const LARAVEL = process.env.LARAVEL_API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } | Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await Promise.resolve(params);
    const id = resolvedParams.id;
    const cookieStore = await cookies();
    const token = cookieStore.get('auth_token')?.value;
    const cookie = req.headers.get('cookie') || '';
    const body = await req.json();

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };
    if (cookie) headers['Cookie'] = cookie;
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${LARAVEL}/api/admin/toppings/${id}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(body),
    });

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update topping' }, { status: 500 });
  }
}

export async function DELETE(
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

    const res = await fetch(`${LARAVEL}/api/admin/toppings/${id}`, {
      method: 'DELETE',
      headers,
    });

    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete topping' }, { status: 500 });
  }
}
