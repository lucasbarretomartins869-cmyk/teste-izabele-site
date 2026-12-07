export default {
  async fetch(request, env) {
    const response = await env.ASSETS.fetch(request);
    if (response.status === 404 && request.method === 'GET') {
      const fallback = await env.ASSETS.fetch(new URL('/404.html', request.url));
      if (fallback.ok) {
        return new Response(fallback.body, {
          status: 404,
          headers: fallback.headers,
        });
      }
    }
    return response;
  },
};
