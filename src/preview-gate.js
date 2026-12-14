// One-click private design preview. Secret is configured in the Worker secret
// store, never bundled with the public site or committed to the repository.
const cookieName = 'cv_preview';
const deny = () => new Response('Preview access required', {
  status: 403,
  headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'no-referrer' },
});

export default {
  async fetch(request, env) {
    if (!env.CARVISTA_PREVIEW_KEY) return deny();
    const url = new URL(request.url);
    const key = url.searchParams.get('access');
    if (key === env.CARVISTA_PREVIEW_KEY && url.pathname === '/') {
      return new Response(null, {
        status: 302,
        headers: {
          Location: '/',
          'Set-Cookie': `${cookieName}=${encodeURIComponent(key)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=86400`,
          'Cache-Control': 'no-store',
          'Referrer-Policy': 'no-referrer',
          'X-Robots-Tag': 'noindex, nofollow',
        },
      });
    }
    const authorized = request.headers.get('Cookie')?.split(';').some(part => part.trim() === `${cookieName}=${encodeURIComponent(env.CARVISTA_PREVIEW_KEY)}`);
    if (!authorized) return deny();
    const response = await env.ASSETS.fetch(request);
    const headers = new Headers(response.headers);
    headers.set('X-Robots-Tag', 'noindex, nofollow');
    headers.set('Referrer-Policy', 'no-referrer');
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  },
};
