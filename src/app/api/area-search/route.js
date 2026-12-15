import { NextResponse } from 'next/server';
import { API_BASE_URL } from '@/api/config';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('query') || '';

    if (!query) {
      return NextResponse.json({ error: 'query param required' }, { status: 400 });
    }

    // Use an environment variable to keep the paid token secret on the server.
    const BEARER = process.env.AREA_SEARCH_JWT || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX3Bob25lIjoiOTE4MjQ1MDc3MCJ9.RjEl6Sl5oNBj-_lW7-gKHqS5PcBU6TVYHwaPFPdmsTg';

    const externalRes = await fetch(`${API_BASE_URL}/admin/area-search?query=${encodeURIComponent(query)}`, {
      method: 'GET',
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${BEARER}`,
      },
    });

    const text = await externalRes.text();

    // Proxy the exact status and body through to the client
    return new Response(text, {
      status: externalRes.status,
      headers: { 'Content-Type': externalRes.headers.get('content-type') || 'application/json' },
    });
  } catch (err) {
    return NextResponse.json({ error: 'proxy error', details: String(err) }, { status: 500 });
  }
}
