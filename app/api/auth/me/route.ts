import { NextRequest, NextResponse } from 'next/server';

const LARAVEL = process.env.LARAVEL_API_URL || 'http://localhost:8000';

export async function GET(req: NextRequest) {
  try {
    const cookie = req.headers.get('cookie') || '';
    const laravelRes = await fetch(`${LARAVEL}/api/auth/me`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Cookie': cookie,
      },
    });

    if (!laravelRes.ok) {
      return NextResponse.json({ user: null }, { status: 200 });
    }

    const data = await laravelRes.json();
    return NextResponse.json(data, { status: 200 });
  } catch {
    return NextResponse.json({ user: null }, { status: 200 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const cookie = req.headers.get('cookie') || '';
    const laravelRes = await fetch(`${LARAVEL}/api/auth/logout`, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Cookie': cookie,
      },
    });

    const response = NextResponse.json({ success: true });

    // Clear session cookie
    response.cookies.delete('laravel_session');
    response.cookies.delete('XSRF-TOKEN');

    const setCookies = laravelRes.headers.getSetCookie?.() ?? [];
    setCookies.forEach((c) => response.headers.append('Set-Cookie', c));

    return response;
  } catch {
    return NextResponse.json({ error: 'Logout failed' }, { status: 500 });
  }
}
