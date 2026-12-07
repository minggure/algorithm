import fallback from './readme-fallback.js';

const REFRESH_MS = 60_000;

const elements = new Set(`a article b blockquote br caption code dd del details div dl dt em figcaption figure
  h1 h2 h3 h4 h5 h6 hr i img kbd li markdown-accessiblity-table ol p path picture pre s samp section small
  source span strong sub summary sup svg table tbody td th thead themed-picture tr ul`.split(/\s+/));
const attributes = new Set(`align alt aria-hidden aria-label class colspan d dir height media open role rowspan
  scope start title valign viewbox width`.split(/\s+/));

export function renderReadme(source, repo, branch) {
  const files = `https://github.com/${repo}/blob/${branch}/`;
  const assets = `https://raw.githubusercontent.com/${repo}/${branch}/`;

  function resolve(value, base) {
    if (!value) return null;
    try {
      const url = new URL(value, base);
      return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
    } catch {
      return null;
    }
  }

  const rewriter = new HTMLRewriter().on('*', {
    element(element) {
      const tag = element.tagName;
      if (!elements.has(tag)) {
        element.remove();
        return;
      }
      const original = new Map(element.attributes);
      for (const name of original.keys()) {
        if (!attributes.has(name)) element.removeAttribute(name);
      }

      if (tag === 'a') {
        const id = original.get('id');
        const href = original.get('href');
        if (id?.startsWith('user-content-')) element.setAttribute('id', id);
        if (href?.startsWith('#')) {
          element.setAttribute('href', '#user-content-' + href.slice(1).replace(/^user-content-/, ''));
        } else {
          const url = resolve(href, files);
          if (url) element.setAttribute('href', url);
          if (url && original.get('target') === '_blank') {
            element.setAttribute('target', '_blank');
            element.setAttribute('rel', 'noopener noreferrer');
          }
        }
      }
      if (tag === 'img') {
        const src = resolve(original.get('src'), assets);
        if (src) element.setAttribute('src', src);
        element.setAttribute('loading', 'lazy');
        element.setAttribute('decoding', 'async');
      }
      if (tag === 'source') {
        const srcset = (original.get('srcset') ?? '').split(',').flatMap(candidate => {
          const [value, descriptor] = candidate.trim().split(/\s+/);
          const url = resolve(value, assets);
          if (!url) return [];
          return descriptor && /^(?:\d+w|[\d.]+x)$/.test(descriptor) ? `${url} ${descriptor}` : url;
        });
        if (srcset.length) element.setAttribute('srcset', srcset.join(', '));
      }
    },
  });
  return rewriter.transform(new Response(source, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })).text();
}

export async function readmeForPage(request, env, ctx, github, repo, branch) {
  const cache = globalThis.caches?.default;
  const key = new URL('/.well-known/algorithm-study-readme', request.url).href;
  const previous = await cache?.match(key).catch(() => undefined);
  const checkedAt = Number(previous?.headers.get('X-Checked-At'));
  if (previous && Date.now() - checkedAt < REFRESH_MS) return previous.text();

  const refresh = (async () => {
    const html = await github(`/readme?ref=${branch}`, env, 'application/vnd.github.html+json');
    const rendered = await renderReadme(html, repo, branch);
    await cache?.put(key, new Response(rendered, {
      headers: { 'Cache-Control': 'max-age=86400', 'X-Checked-At': String(Date.now()) },
    })).catch(() => {});
    return rendered;
  })();

  if (ctx) {
    ctx.waitUntil(refresh.catch(() => {}));
    return previous ? previous.text() : renderReadme(fallback, repo, branch);
  }
  try {
    return await refresh;
  } catch {
    return previous ? previous.text() : renderReadme(fallback, repo, branch);
  }
}
