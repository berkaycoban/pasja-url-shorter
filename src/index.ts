interface Env {
	KV: KVNamespace;
}

export default {
	async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
		const method = request.method;

		if (method === 'GET') {
			try {
				const url = new URL(request.url);
				const pathname = url?.pathname || '/';
				const key = pathname.slice(1);

				if (!key) {
					return new Response('Key is required in the URL path', { status: 400 });
				}

				const storedUrl = await env.KV.get(key);

				if (storedUrl) {
					return new Response(storedUrl);
				}

				return new Response('URL not found', { status: 404 });
			} catch (error) {
				return new Response('Invalid URL', { status: 400 });
			}
		}

		if (method === 'POST') {
			const body = (await request.json()) as { url: string };
			const url = body.url || '';

			if (url) {
				const code = crypto.randomUUID().replace(/-/g, '').slice(0, 14);

				await env.KV.put(code, url, {
					expirationTtl: 60 * 60 * 24 * 1, // 1 day
				});

				return new Response(`Shortened URL code: ${code}`, { status: 201 });
			}

			return new Response('URL is required in the request body', { status: 400 });
		}

		return new Response('Method not allowed', { status: 405 });
	},
} satisfies ExportedHandler<Env>;
