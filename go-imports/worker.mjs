// The keys are the first path segment. Go also probes subpackages when finding a module.
const modules = new Map([
  ['forj', 'goforj.dev/forj git https://github.com/goforj/goforj cmd/forj'],
  ['httpclient', 'goforj.dev/httpclient git https://github.com/goforj/httpclient vanity'],
])

export default {
  async fetch(request) {
    const url = new URL(request.url)
    if ((request.method === 'GET' || request.method === 'HEAD') && url.searchParams.get('go-get') === '1') {
      const module = modules.get(url.pathname.split('/')[1])
      if (module) {
        const html = `<!doctype html><html><head><meta name="go-import" content="${module}"></head></html>`
        return new Response(request.method === 'HEAD' ? null : html, {
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        })
      }
    }
    return fetch(request)
  },
}
