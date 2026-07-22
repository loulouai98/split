import { NextRequest, NextResponse } from 'next/server';

const LARAVEL = process.env.LARAVEL_API_URL || 'http://localhost:8000';

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const cookie = req.headers.get('cookie') || '';
  const body = await req.json();
  const res = await fetch(`${LARAVEL}/api/admin/menu/${params.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json', Cookie: cookie },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const cookie = req.headers.get('cookie') || '';
  const res = await fetch(`${LARAVEL}/api/admin/menu/${params.id}`, {
    method: 'DELETE',
    headers: { Accept: 'application/json', Cookie: cookie },
  });
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
