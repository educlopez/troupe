# troupe-avatars

Named cast for UI mocks: people, animals, shaders, and bots. Every member has a name, gender, species, role, and traits, so lists, comments, and empty states stay consistent.

The npm package is `troupe-avatars`. Photos ship inside it. Shaders are drawn on a canvas from a seed, with no external avatar service.

## Cast

| Kind | What you get |
| --- | --- |
| People | 50 photographic portraits |
| Animals | 18 photographs, three each of dog, cat, horse, chameleon, fish, and bird |
| Shaders | Six canvas variants: `mesh`, `dither`, `grain`, `warp`, `swirl`, `waves`. Each can be still or live. |
| Bots | Ten object-like faces. Twelve feelings: most move the body, and thinking, sleep, confusion and error turn it into another shape. Clay and glaze are ours. Still in a list. |

A geometric `fauna` engine is still in the package for simple animal marks. The default animal cast is the photographs.

## Install

```bash
npm install troupe-avatars
```

Photo members need their PNGs on a public URL. Copy them into the app once:

```bash
pnpm exec troupe-avatars-copy-assets public/troupe-assets
```

Default URLs are `/troupe-assets/people/…` and `/troupe-assets/animals/…`. Point them at a CDN if you prefer:

```ts
import { setAssetBase } from "troupe-avatars";

setAssetBase("https://cdn.example.com/troupe");
```

### Next.js (App Router)

```ts
// next.config.ts
const nextConfig = { transpilePackages: ["troupe-avatars"] };
export default nextConfig;
```

`Avatar` is a client component.

```tsx
"use client";
import { Avatar, people, pick, shaderStyles } from "troupe-avatars";

<Avatar member={people.mayaSolis} size={40} />
<Avatar seed={user.id} appearance={shaderStyles.mesh} />
<Avatar seed={user.id} appearance={{ ...shaderStyles.dither, animated: true }} />
<Avatar member={pick(user.id, { kind: "animal", species: "dog" })} />
```

## Query

```ts
import { query, pick, get } from "troupe-avatars";

query({ kind: "person", gender: "female", traits: ["glasses"] });
query({ kind: "animal", species: "cat" });
pick("comment-42", { kind: "person" }); // same seed, same member
get("maple-golden");
```

## Gallery

`apps/showcase` is a Next.js gallery of the full cast. From this repo:

```bash
pnpm install
pnpm showcase
```

To host it on Vercel, set the project **Root Directory** to `apps/showcase`. The app copies photo assets into `public/` on build. Install and build run from the workspace root so the local package resolves:

- Install: `cd ../.. && pnpm install --frozen-lockfile`
- Build: `cd ../.. && pnpm --filter troupe-showcase build`

## Why Untitled UI photos are not in this package

[Untitled UI avatars](https://www.untitledui.com/resources/avatars) are free to use in your own products. They are not free to republish as another UI kit or npm asset pack. Use those files inside an app. Do not vendor them here.

Portrait and animal stills in this repo were generated for the cast. See [SOURCES.md](./SOURCES.md) for what is safe to ship.

## License

[MIT](./LICENSE)
