# Conventions

The one spec for how Vela OS is built. Read it before writing any component, section or page.

The rules come from the code that is already here, plus `.builderrules` and `CLAUDE.md`. Rules 1 to 18 keep the numbering the `README.md` refers to. Rules marked **New** did not exist in the original code and were added for Vela OS.

When a rule and existing code disagree, follow the rule and fix the code you are already touching.

## Foundations

### 1. Check the type scale first

Compare the design's mobile and desktop `h1`, `h2`, `h3` and `p` values with `@layer base` in `app/globals.css`. If they differ, update the globals, not the component.

| Style | Size | Weight | Use |
| --- | --- | --- | --- |
| `h1`, `.h1-style` | 26px | 700 | Screen title |
| `h2`, `.h2-style` | 17px | 700 | Panel and dialog title |
| `h3`, `.h3-style` | 15px | 600 | Item title |
| `p`, `.p-style` | 14px, 1.5 line height | 400 | Sentences |
| `.summary-style` | 18px, Playfair Display | 400 | The one summary sentence per screen |
| `.caption-style` | 13px | 400 | Labels, hints, table headers. Nothing is smaller. |

Archivo is the typeface. Playfair Display is only for the summary sentence.

### 2. Folder structure

| Path | Holds |
| --- | --- |
| `app/` | Routes and metadata only. A page composes components and holds no markup of its own. |
| `components/_ui/` | Primitives with no product knowledge: `Button`, `Tag`, `Table`, `Sheet`, `Field`. |
| `components/vela/shell/` | Menu, top bar, command menu, toast. |
| `components/vela/shared/` | Pieces used by several screens: `Screen`, `Hero`, `Panel`, `DataTable`, `Orb`, `LineChart`, `MapGrid`. |
| `components/vela/screens/` | One file per screen. Bigger parts live in `pipeline/`, `client/` and `portal/`. |
| `lib/vela/` | Who can see what, scoring rules, answers, message drafts and formats. |
| `lib/` | Pure functions and constants. No JSX. |
| `stores/` | `zustand` stores, one per screen. |
| `data/` | Mock data and its types. Phase 1 replaces the data. |
| `public/assets/images/` | Mirrors `components/`: `_common/` and one folder per screen. |

- File names are kebab-case. A component is the default export of its file. Primitives with several parts, such as `Table`, use named exports.
- Props are a `type` named `<Component>Props`, declared above the component.
- Import with the `@/` alias across folders and `./` inside one.
- Add `"use client"` only to files that use state, effects, stores or browser APIs.

### 3. Screen structure

A screen is a `Screen` with a title, one summary sentence, up to five figures, actions and an `empty` message. `Screen` draws the gradient hero and the loading, empty and error states. Everything below it sits in a `Panel`.

Screens are named by the hash, such as `#pipeline` or `#client-ridgeline`. `hooks/use-route.ts` reads it and `go()` changes it. Add new screens to `VIEWS` in `lib/vela/access.ts`, which also decides which role can open them.

### 4. Typography

Do not add font size, weight or line height to `h1`, `h2`, `h3` or `p`. Use the classes in rule 1 on other elements.

Every number that can change or be compared uses `tabular-nums`. Number columns align right.

### 5. Buttons

Every clickable action is a `Button` with an explicit `variant`. Never a bare `<button>` or a `div` with `onClick`.

| Variant | Use |
| --- | --- |
| `primary` | The one main action on a surface |
| `secondary` | Toolbar and header actions |
| `subtle` | Cancel and close beside a primary |
| `muted` | An action inside a filled area |
| `ghost` | Icon buttons and quiet inline actions |
| `nav` | Sidebar items |
| `item` | A full width clickable row in a list |
| `link` | A text link |

Pass `href` to render a link. An icon-only button needs an `aria-label`.

### 6. Text width

Limit headings and paragraphs with `em`: the design's max width in px divided by the font size. A 420px paragraph at 14px is `max-w-[30em]`.

### 7. Tailwind only

No CSS modules, no inline styles, no second UI library. Merge classes with `cn()` from `@/lib/utils`. Use `cva` when a primitive has variants.

Colors come from tokens in `app/globals.css`. Some primitives still hold raw hex values for shadows and hover fills. Do not add new ones.

### 8. Borders between stacked items

- A plain list uses `divide-y divide-border`.
- A grid of cells uses `gap-px p-px` on the parent and `outline-1 outline-border` on each cell, as in `table-footer.tsx`.
- Panel sections use the inset bottom shadow in `detail-section.tsx`, removed on the last one.

Never put a border on every item, which doubles the line.

### 9. SVG

Import an SVG as a component only when it takes a color or size from CSS. Its fill or stroke is then `currentColor`. Otherwise load it by path. Decorative icons get `aria-hidden`.

### 10. Motion

Use the shared easings: `ease-power3-out` in Tailwind, `ease` from `@/lib/easings` in `motion`. Things entering use an `-out` curve and things leaving use an `-in` curve.

| What | Duration |
| --- | --- |
| Hover and color | 150ms |
| Menus | 200ms in, 150ms out |
| Dialogs | 250ms in, 200ms out |
| Sheets | 350ms in, 250ms out |

### 11. First paint

Inline small images above the fold with `inlineAsset()`, which warns above 24KB. Do not inline anything below the fold.

### 12. Responsive

- Everything works from 320px up. The sidebar becomes a sheet below `lg`.
- Filters are inline menus from `sm` up and one bottom sheet below it. Both read the same options file.
- Tables scroll sideways inside `ScrollArea`. The page never does.
- Panels fill the width on phones and take a fixed width from `sm` up.
- Media keeps its shape with an aspect ratio wrapper.

### 13. No code comments

Names carry the meaning. A few starter files still have comments. Remove them when you edit those files.

### 14. Figma layer names

`[[hover]]` marks a hover state, `[[export]]` marks an asset to export, `[[lightbox-image]]` marks an image that opens in the lightbox.

### 15. Media goes through `Asset`

Every image, video, Rive and Lottie uses `Asset` with a `type`. `width` and `height` are the aspect ratio, not pixels. People use `Avatar`, which wraps it.

### 16. Icons

Icons are exported from the design into `public/assets/images`. No icon library.

### 17. Scroll position

`components/vela/app.tsx` scrolls to the top when the screen changes. Do not scroll anywhere else.

### 18. Page metadata

`lib/seo.ts` is the only place for the product name, company name, URL and route list. Each page exports `pageMetadata()`, which builds the title as `Page | Vela OS`. Add each public route to `SITE_ROUTES`.

## Vela OS rules

### 19. One status system (New)

There are four statuses. They live in `lib/status.ts` and the `--status-*` tokens.

| Status | Color | Means | Score | Trend |
| --- | --- | --- | --- | --- |
| `good` | Green | On track | 70 and up | Rising |
| `warning` | Amber | Needs attention | 40 to 69 | Flat |
| `critical` | Red | At risk | Under 40 | Dropping |
| `neutral` | Gray | No judgment, or not enough data | None | Under two readings |

- Green, amber and red appear only when something is being judged. A category, such as a segment, a stage or a lead source, is always `neutral`.
- Get the status from `scoreStatus()` or `trendStatus()`. Never choose a color in a component.
- A trend compares the average of the recent half with the average of the earlier half. Within 5% is flat. The chart shows the earlier half dimmed.
- Color is never the only signal. A tag prints its word, a score prints its number, a trend prints or announces its direction.
- A breakdown with no agreed target, such as pipeline stages, is `neutral`.
- Form errors use the critical color with a written fix.
- `--selected` marks the chosen option in a menu. It is not a status.

The 70 and 40 cut-offs and the 5% band are starting values. Change them in `lib/status.ts` only.

Each status has five tokens: the base for fills and icons, `-muted` for dimmed bars, and `-surface`, `-line` and `-text` for tags.

### 20. Tables

- Use the `Table` primitives. Header height is 40px, row height is 60px in `DataTable` and cell padding is 12px, on every table.
- Use `DataTable`. Each column has a key, label, cell, optional sort and the width below which it hides.
- Text aligns left, numbers align right, small charts align center.
- Clicking a row opens its detail panel. Controls inside a row stop the click from reaching it. Each row also has a real button that opens the same panel, so the keyboard can reach it.

### 21. State

- A store holds what several parts of a screen share: filters, selection, which panel is open.
- Read one value per selector: `useVela((state) => state.data)`.
- Change data only through an action in `stores/vela-store.ts`. Each one goes through `commit()`, which shows a message with Undo.
- A draft that one component owns stays in `useState`.
- Filtering, sorting and formatting are pure functions in `lib/`, called through `useMemo`.
- Opening one panel closes the other.

### 22. Every screen has five states (New)

Ready, loading, empty, no matches and error. Loading keeps the table's row height so nothing jumps. Empty says what belongs here and offers one action. No matches offers to clear the filters. Error says what to try next.

### 23. Command menu

Every screen and every main action is reachable from Cmd+K or Ctrl+K. Add `keywords` for the other words people would type.

### 24. Forms

- Use `Field` for the label, hint and error. A placeholder is an example, never the label.
- Check on submit, focus the first field that failed, set `aria-invalid` and link the message with `aria-describedby`.
- Reset the draft when the dialog has closed, not when it opens.

### 25. Writing (New)

- Plain English from the reader's side. Short sentences. No em dashes.
- Sentence case for all new text. Existing title case labels change when their screen is rebuilt.
- Buttons start with a verb.
- Clients see calls, booked jobs, reviews and Google Maps, never agency jargon.

### 26. CSV

Export with `downloadCsv()` in `lib/csv.ts`. It already guards against spreadsheet formulas in user text. Never build a CSV string by hand.

### 27. Next.js 16

Read the guide in `node_modules/next/dist/docs/` before writing routing, data fetching or server code. Middleware is now `proxy.ts`. Use it for quick redirects only. Permission checks belong in the database rules and on the server, never in the proxy alone.

### 28. Secrets and data (New)

This repo is a test bed for prototypes: looks, feel and CRM ideas. It never connects to, deploys over or changes the main Vela OS or its data. Use sample data and separate test accounts only, never real client records.

Keys live in `.env.local` and are never committed. Ask before any destructive database change, and before writing to a live GoHighLevel, Stripe or Supabase account.

## Done means

1. `npm run lint` and `npm run build` pass.
2. Seed data makes every screen look real.
3. The screen works at phone width and by keyboard.
4. `interface-review` has been run on each new screen and its findings are fixed.

## Brand

- Green `#5cd87b` is the only brand color. Forest greens carry the gradients. One solid green button per view.
- The team side is dark by default. Anything a client reads is light by default. Both work in both.
- The strong gradient belongs to the hero. Panels stay quiet.
- The glass orb comes from the logo. Use it once per screen, for the one number that matters.
- Amber is not a brand color. It exists only as the warning status.

## Known gaps

| Gap | When to fix |
| --- | --- |
| Data lives in memory and resets on reload | Supabase phase |
| Roles hide screens in the browser only. That is not security. | Supabase phase, with rules in the database |
| Stripe, GoHighLevel and n8n are sample rows | Webhooks phase |
| No vector logo, so the mark is a PNG | When the source file is available |
| Share image `/opengraph-image.jpg` is missing | Before launch |
| `npm audit` lists 4 issues in `svgo`, a build tool used through `@svgr/webpack` | When `@svgr` updates |
