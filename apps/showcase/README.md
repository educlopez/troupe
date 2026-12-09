# Troupe gallery

Public Next.js gallery for the `troupe-avatars` cast: people, animals, and generative effects.

```bash
# from the repo root
pnpm install
pnpm showcase
```

Photo files are copied into `public/troupe-assets` before dev and build. That folder is generated and is not committed.

On Vercel, set the project root to `apps/showcase`. Install and build commands live in `vercel.json` and run from the workspace root.
