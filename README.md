# Burn

> See where your tokens burn.

AI token usage dashboard by Dito Rifki Irawan (Caseinn). It shows how many AI tokens were consumed: tokens, calls, cost, providers, models, and when usage happens.

## In One Minute

Think of 9router as a cash register for AI usage. It keeps a receipt book on your computer. This project turns that receipt book into a small summary sheet, puts a copy in private cloud storage, and shows a computed view on the dashboard.

- Your computer makes the summary and uploads it to private cloud storage.
- The dashboard asks a server endpoint for the numbers matching the selected filters.
- The browser never receives the full snapshot, only computed totals, provider rows, model rows, chart points, and rhythm cells.
- Sync runs at **09:00, 12:00, and 16:00 WIB** while the computer is on. Every run reads the full receipt book, so the next run catches up anything missed while the computer was off.

## What You See

- Total burn and filters: switch between `30D`, `90D`, `12M`, or `ALL`, and share the view by copying the URL (for example `?range=30d&granularity=daily`).
- Burn by period: a stacked bar chart showing spend and tokens per provider, grouped by day or month.
- Usage rhythm: a weekday-by-hour heatmap in WIB showing when usage usually happens.
- Model leaderboard: the top 5 models by total tokens, merged across providers.
- Theme toggle: light and dark mode.
- Footer: shows that the numbers came from the private cloud snapshot and when it was generated.

## How the Data Flows

```mermaid
flowchart TD
    A["9router SQLite on your computer"] --> B["Export script builds a usage.json snapshot"]
    B --> C["Sync script uploads it to a private Vercel Blob"]
    C --> D["/api/usage reads the private blob server-side"]
    D --> E["API returns only the computed numbers for the selected range"]
    E --> F["Dashboard renders those computed numbers"]
```

The snapshot groups every row by **WIB (UTC+7)** date and hour.

## One-Time Setup

You need Bun, a local 9router database, and a Vercel project.

1. Deploy this repository to Vercel.
2. In the Vercel project, create a private Blob store and connect it to Production, Preview, and Development.
3. Copy `.env.example` to `.env` and fill in:
   - `BLOB_READ_WRITE_TOKEN`: the private Blob store token. This stays on your computer and in Vercel's server env only.
   - `BLOB_USAGE_PATHNAME`: optional, defaults to `usage.json`.
   - `SITE_URL`: optional, the public production origin used for canonical, sitemap, robots, and llms URLs. Defaults to `https://burn.ditorifki.my.id`.
4. Run `bun run sync` once to create and upload the first private cloud snapshot.
5. Open the dashboard. It calls `/api/usage`, and the footer should show **Private cloud snapshot**.

### Schedule the Automatic Sync (Windows)

Create three tasks in Task Scheduler, or one task repeated three times, at **09:00, 12:00, and 16:00 WIB**:

- Program: `cmd`
- Arguments: `/c bun run sync`
- Start in: the project folder (for example `C:\path\to\burn-dashboard`)
- Run only when you are logged on, because 9router's database lives in your user profile.
- Enable **Run task as soon as possible after a scheduled start is missed** so opening the laptop after a missed run triggers the catch-up sync.

Test it manually first with `bun run sync`.

## Commands

| Command                | What it does                                                                         |
| ---------------------- | ------------------------------------------------------------------------------------ |
| `bun run dev`          | Start the local dev server.                                                          |
| `bun run data`         | Build `src/data/usage.json` from the local 9router database only.                    |
| `bun run sync`         | Build the snapshot, save it locally, and upload it to the private Vercel Blob store. |
| `bun run build`        | Build the static site.                                                               |
| `bun run format`       | Format code.                                                                         |
| `bun run format:check` | Check formatting.                                                                    |

By default the scripts read `%APPDATA%\9router\db\data.sqlite` on Windows or `~/.config/9router/db/data.sqlite` elsewhere. Pass a path to override:

```sh
bun run data "C:\path\to\data.sqlite"
bun run sync "C:\path\to\data.sqlite"
```

## Model Merge Rules

The dashboard merges model rows so the same model from different providers appears once:

- The merge key is the model name after the last `/`, for example `z-ai/glm-5.3-flash` becomes `glm-5.3-flash`.
- Names are compared case-sensitively.
- Suffixes such as `:free` or `:netra` are part of the model name and stay separate.
- The dashboard sums requests, prompt/completion/cached tokens, and cost across providers and days in the selected range.
- The leaderboard ranks by total tokens; share is the model's tokens divided by all tokens in the active range.
- Provider labels show the top two providers by cost, plus `+N` when more are involved.
- Provider labels have small overrides (for example `sumopod` displays as `SumoPod`).

## Discoverability

- The page head includes canonical URL, author metadata, Open Graph, Twitter Card, theme colors, icons, web manifest, and `WebApplication` JSON-LD crediting Dito Rifki Irawan (Caseinn).
- `/sitemap-index.xml` is generated by `@astrojs/sitemap` and excludes `/api/`.
- `/robots.txt` allows crawlers and points to the sitemap while disallowing `/api/`.
- `/llms.txt` describes the AI token usage dashboard, API, and snapshot rules for AI agents.
- `/api/*` returns `X-Robots-Tag: noindex, nofollow`.

## Refresh Behavior

- The dashboard requests `/api/usage?range=...&granularity=...` on load and whenever a filter changes.
- The API reads the private blob on the server, computes the merged view, and returns only computed numbers.
- The edge caches API responses for 60 seconds so repeated requests stay fast.
- URL params still hold the selected range and granularity, so views can be shared.

## Security and Cost

- Never commit `.env` or the Blob read/write token. Only the local sync script needs write access.
- `vercel.json` sets basic response headers: `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and `Permissions-Policy`.
- The Blob store is private. The browser only gets computed numbers from `/api/usage`; it never receives the full snapshot or raw daily rows.
- `/api/usage` is public by default. Anyone with the dashboard URL can request the same computed views for different ranges. To require login, enable Vercel Authentication for All Deployments (free; viewers need a Vercel account) or add an app password gate.
- The snapshot is about 134 KB, so three uploads a day and normal API requests fit in the Vercel free tier.

## For Developers

- `scripts/usage-snapshot.ts` reads SQLite and builds the typed snapshot.
- `scripts/export-usage.ts` writes the local `src/data/usage.json` copy.
- `scripts/sync-usage.ts` uploads it to the private Vercel Blob with overwrite enabled.
- `api/usage.ts` reads the private blob on the server and returns only computed dashboard numbers.
- `src/hooks/use-dashboard.ts` syncs range/granularity with the URL and calls `/api/usage`.
- `src/lib/usage.ts` contains the pure aggregation and merge logic.
- `src/pages/index.astro` stays thin; the dashboard renders client-side so URL filters apply on the first render without a flicker.

## Author

Built by Dito Rifki Irawan, online as Caseinn (GitHub: https://github.com/Caseinn, Instagram: https://instagram.com/ditorifkii, LinkedIn: https://linkedin.com/in/ditorifki).

## Future Goals

Build one source of truth for AI usage across every machine and coding agent:

- Collect usage from all AI coding agents, not only 9router.
- Normalize it into one deduplicated event table so repeated imports stay clean.
- Keep local data and an optional cloud copy, with automatic syncing.
- Drive the dashboard and spend analytics from that same data.

## License

MIT — see [LICENSE](LICENSE).
