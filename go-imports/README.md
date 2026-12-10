# Go module discovery

The Worker answers Go's `?go-get=1` requests from a static map. For ordinary visits, Cloudflare forwards the request to the docs origin. Module archives come from Git or the user's Go proxy.

The production route in `wrangler.jsonc` covers the released `goforj.dev/forj` command. The `httpclient` entry is available for local testing. Add its Cloudflare route when publishing the first vanity tag.

Run the checks from this directory.

```sh
node --test worker.test.mjs
npx wrangler@4.173.1 deploy --dry-run
```

To deploy, confirm the configured route is available in the `goforj.dev` zone, then run `npx wrangler@4.173.1 deploy`. Verify the published mapping from outside the repository.

```sh
curl -fsS 'https://goforj.dev/forj?go-get=1'
GOWORK=off GOPROXY=direct go list -m -json goforj.dev/forj@latest
```
