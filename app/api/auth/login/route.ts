import { NextRequest, NextResponse } from 'next/server';

const LARAVEL = process.env.LARAVEL_API_URL || 'http://localhost:8000';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // First, get CSRF cookie from Laravel
    await fetch(`${LARAVEL}/sanctum/csrf-cookie`, {
      method: 'GET',
      credentials: 'include',
    });

    const laravelRes = await fetch(`${LARAVEL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(body),
      credentials: 'include',
    });

    const data = await laravelRes.json();

    if (!laravelRes.ok) {
      return NextResponse.json(data, { status: laravelRes.status });
    }

    // Build response and forward the httpOnly session cookie from Laravel
    const response = NextResponse.json({ user: data.user }, { status: 200 });

    // Forward all Set-Cookie headers from Laravel to the browser
    const setCookies = laravelRes.headers.getSetCookie?.() ?? [];
    setCookies.forEach((cookie) => {
      response.headers.append('Set-Cookie', cookie);
    });

    return response;
  } catch {
    return NextResponse.json({ error: 'Login failed' }, { status: 500 });
  }
}
