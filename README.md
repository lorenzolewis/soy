# soy

The source for [lorenzo.soy](https://lorenzo.soy), Lorenzo Lewis's "About me" site: his work, projects, skills and the places he has lived.

[![Screenshot of lorenzo.soy](docs/images/screenshot.png)](https://lorenzo.soy)

## Stack

- [Astro](https://astro.build/) static site, written in TypeScript
- Served as static assets from a [Cloudflare Worker](https://developers.cloudflare.com/workers/static-assets/), deployed with [Wrangler](https://developers.cloudflare.com/workers/wrangler/)
- [pnpm](https://pnpm.io/) and Node 26 (see `.node-version`)
- [oxlint](https://oxc.rs/docs/guide/usage/linter.html) for linting, `node --test` for tests

## Development

```bash
pnpm install
```

```bash
pnpm dev
```

| Command | What it does |
| --- | --- |
| `pnpm dev` | Start the Astro dev server |
| `pnpm build` | Type-check with `astro check`, then build to `dist/` |
| `pnpm preview` | Serve the built site locally |
| `pnpm lint` | Lint with oxlint |
| `pnpm test` | Run the tests in `test/` |
| `pnpm deploy` | Build and deploy to Cloudflare (lorenzo.soy) |
| `pnpm deploy:preview` | Build and upload a Workers Preview for the current branch |

## License

All rights reserved. The code and content are not licensed for reuse.
