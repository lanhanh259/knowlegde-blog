# Architecture

## Pattern
**Next.js 16 App Router** — Monolith, feature-based structure with server components as default.

## Layer Separation

```
app/                    ← Pages (App Router)
  layout.tsx            ← Root layout với ThemeProvider
  page.tsx              ← Home (Server Component, fetch data trực tiếp)
  admin/page.tsx        ← Admin page
  posts/[id]/page.tsx   ← Post detail
  api/                  ← API Routes (Route Handlers)
    posts/route.ts
    posts/[id]/route.ts
    topics/route.ts
    topics/[id]/route.ts

components/             ← UI Components
  Header.tsx            ← Server/Client
  HomeClient.tsx        ← "use client" — state + search/filter
  AdminClient.tsx       ← "use client" — admin CRUD
  PostFormModal.tsx     ← "use client"
  ui/                   ← Shadcn UI primitives

lib/                    ← Business logic + data layer
  posts.ts              ← CRUD dùng fs (Node.js)
  topics.ts             ← CRUD dùng fs (Node.js)
  utils.ts              ← cn() helper

types/index.ts          ← Shared types (Post, Topic)
data/                   ← JSON flat-file storage
  posts.json
  topics.json
```

## Architecture Pattern
- **Server Components** fetch data trực tiếp từ `lib/` (không qua API)
- **Client Components** (`"use client"`) handle interactivity, gọi API Routes để mutate
- **API Routes** chỉ dùng cho mutations (POST/PUT/DELETE), không cho reads

## Data Flow
```
User → Server Component (page.tsx)
         ↓ calls lib/posts.ts directly (SSR)
         ↓ passes data as props to Client Component
Client Component ←→ /api/* (mutations via fetch)
                         ↓
                    lib/posts.ts / lib/topics.ts
                         ↓
                    data/posts.json / data/topics.json
```

## Module Entry Point Archetype
**Direct Import** — mỗi file import trực tiếp, không dùng barrel index.ts
- `import { getAllPosts } from "@/lib/posts"`
- `import { Button } from "@/components/ui/button"` (Shadcn pattern)

## External Integrations
- **next-themes** — dark mode management
- **Tiptap** — rich text editor (client-side only)
- **@dnd-kit** — drag & drop for topic reordering
- Không có external API/backend
