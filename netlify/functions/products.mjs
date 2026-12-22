// Server side: the token lives in Netlify environment variables, never in the page.
export default async () => {
  const token = process.env.FOURTHWALL_STOREFRONT_TOKEN;
  if (!token) return Response.json({ error: 'Token not set' }, { status: 500 });
  const results = [];
  for (let page = 0, more = true; more; page++) {
    const q = new URLSearchParams({ storefront_token: token, currency: 'AUD', page, size: 50 });
    const r = await fetch(`https://storefront-api.fourthwall.com/v1/collections/all/products?${q}`);
    if (!r.ok) return Response.json({ error: 'Fourthwall ' + r.status }, { status: 502 });
    const d = await r.json();
    results.push(...d.results);
    more = d.paging?.hasNextPage;
  }
  return Response.json(results.filter(p => p.type === 'PRODUCT'), { headers: { 'Cache-Control': 'public, max-age=60' } });
};
export const config = { path: '/api/products' };
