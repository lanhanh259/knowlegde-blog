# Stack

## Runtime
- **Node.js** (LTS) — local dev only, `npm run dev`
- **TypeScript 5** — strict mode enabled

## Framework
- **Next.js 16.2.2** — App Router
- **React 19.2.4**

## Styling
- **Tailwind CSS v4** — utility-first, `@import "tailwindcss"` (no config file needed in v4)
- **Shadcn UI** — component library, style: "default", baseColor: "zinc"
- **CSS Variables** — full design token system via oklch colors
- Dark mode: `.dark` class via `@variant dark (&:where(.dark, .dark *))`

## Key Dependencies
| Package | Version | Purpose |
|---------|---------|---------|
| @tiptap/react | ^3.22.1 | Rich text editor |
| @dnd-kit/core | ^6.3.1 | Drag & drop |
| next-themes | ^0.4.6 | Dark mode |
| date-fns | ^4.1.0 | Date formatting |
| uuid | ^13.0.0 | ID generation |
| dompurify | ^3.3.3 | HTML sanitization |
| lucide-react | ^1.7.0 | Icons |
| clsx + tailwind-merge | latest | Class utilities → `cn()` |

## Data Storage
- **Flat JSON files** — `data/posts.json`, `data/topics.json`
- Node.js `fs` module — chỉ dùng trong Server Components và API Routes
- Không có database

## Build / Tooling
- **ESLint 9** — `eslint-config-next` (core-web-vitals + typescript)
- **PostCSS** — @tailwindcss/postcss v4
- Path alias: `@/*` → root

## Dev Commands
```bash
npm run dev    # start dev server
npm run build  # production build
npm run lint   # lint
```
