# Sources & licenses

What we can ship in this package vs what to use only in end products.

## People (photographic)

| Source | License / catch | Ship in npm? |
| --- | --- | --- |
| Magnific generate (Recraft, etc.) | You own the output | **Yes** |
| [Untitled UI avatars](https://www.untitledui.com/resources/avatars) | Free in your designs; **no** competing kits / redistributable libraries | **No** |
| Unsplash / Pexels | Broad commercial use; do not resell as a stock dump | Maybe, with credits |
| Freepik / Magnific stock | Usually **block** shipping a standalone avatar pack | Use in a product, not here |

## Animals

| Source | License | Notes |
| --- | --- | --- |
| Magnific photo cast (`assets/animals/`) | Owned output | Default animal cast |
| `fauna` engine in this repo | MIT | Geometric SVG from seed + species |
| [Kenney Animal Pack Remastered](https://kenney.nl/assets/animal-pack-remastered) | CC0 | Optional illustrated sprites later |

## Effects (owned)

Procedural SVG in this package — **no external avatar APIs**.

| Engine | Variants | Notes |
| --- | --- | --- |
| `shader` | `mesh` `dither` `grain` `warp` `swirl` `waves` | Original canvas shaders. Still or animated from a seed. Not the Paper Shaders package. |
| `bot` | `pebble` `bell` `lantern` `flask` `cloud` `acorn` `pear` `shell` `mushroom` `rocket` | Our silhouettes, feelings and the clay and glaze finishes. Volume, gaze, fluffy and glass come from [open-bot-avatar](https://github.com/DominikScholz/open-bot-avatar) (MIT). Not their example cast, and not their thinking dots or alarm mark. |
| `fauna` | cat, dog, fox, … | Animal SVG mascots |

Inspired by the *idea* of generative avatars (seed → stable image), with Troupe-owned look and names.
