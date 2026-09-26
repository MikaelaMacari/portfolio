# @repo/region-hub-web

Region Intelligence frontend — Angular 22, served under `/region-intelligence/`.

```bash
pnpm dev   # from the repo root; open http://localhost:3000/region-intelligence
```

The portfolio (Next.js) proxies `/region-intelligence/*` to this app (:4200) and
`/region-intelligence/api/*` to `@repo/region-hub-api` (:3001).
