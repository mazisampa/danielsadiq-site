// Public RSS for Daniel's newsletter. The upstream is fixed; no arbitrary proxying.
const FEED = 'https://lifewithoutsemesters.substack.com/feed';
const MAX_BYTES = 2_000_000;
export async function GET() {
  try {
    const upstream = await fetch(FEED, {
      headers: { Accept: 'application/rss+xml, application/xml, text/xml' },
      signal: AbortSignal.timeout(8000),
      redirect: 'error'
    });
    if (!upstream.ok || !upstream.body) throw new Error('Feed unavailable');
    const reader = upstream.body.getReader();
    const decoder = new TextDecoder();
    let size = 0, xml = '';
    while (true) {
      const {done, value} = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_BYTES) { await reader.cancel(); throw new Error('Feed too large'); }
      xml += decoder.decode(value, {stream:true});
    }
    xml += decoder.decode();
    if (!/<rss\b/i.test(xml) || !/<channel\b/i.test(xml) || /<!DOCTYPE|<!ENTITY/i.test(xml)) throw new Error('Invalid RSS');
    return new Response(xml, {headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'",
      'Cache-Control': 'public, max-age=60, s-maxage=300, stale-while-revalidate=600'
    }});
  } catch {
    return new Response('Newsletter temporarily unavailable', {
      status: 502, headers: {'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}
    });
  }
}
