# 📚 Knowledge Blog — Next.js Props Specification

> Dùng file này để hướng dẫn AI (Cursor, Copilot, Claude…) viết code từng component.
> Mỗi section là 1 component với props đầy đủ + mô tả + example data.

---

## ⚙️ Tech Stack

| Layer            | Công nghệ                         | Ghi chú                                                              |
| ---------------- | --------------------------------- | -------------------------------------------------------------------- |
| Framework        | Next.js 14 (App Router)           | Nền tảng chính                                                       |
| Language         | TypeScript                        | Toàn bộ code dùng TypeScript                                         |
| Styling          | Tailwind CSS                      | Không viết CSS riêng                                                 |
| Rich Text Editor | Tiptap                            | Soạn thảo bài viết (bold, italic, màu, ảnh, link...)                 |
| Lưu dữ liệu      | JSON file + Node.js `fs`          | Không dùng database, lưu tại `data/posts.json` và `data/topics.json` |
| Drag & drop      | @dnd-kit/core + @dnd-kit/sortable | Kéo thả sắp xếp topic                                                |
| Dark mode        | next-themes                       | Switch theme sáng/tối, tự nhớ lựa chọn qua localStorage              |
| Format ngày      | date-fns                          | Hiển thị thời gian tương đối                                         |
| ID generation    | uuid                              | Tạo id cho post và topic                                             |
| Môi trường       | Local only (`npm run dev`)        | Không deploy, không cần server hay cloud                             |

### Lưu ý quan trọng

- `content` trong `Post` lưu **HTML string** (output từ Tiptap), không phải Markdown
- Hiển thị content dùng `dangerouslySetInnerHTML` + `dompurify` để sanitize
- Toàn bộ đọc/ghi data qua Node.js `fs` trong API Routes, **không dùng database**

### Lệnh khởi động

```bash
npx create-next-app@latest my-knowledge-blog
# Chọn: TypeScript ✓, Tailwind ✓, App Router ✓

mkdir data
echo "[]" > data/posts.json
echo "[]" > data/topics.json

npm install @tiptap/react @tiptap/pm @tiptap/starter-kit \
  @tiptap/extension-color @tiptap/extension-text-style \
  @tiptap/extension-underline @tiptap/extension-image \
  @tiptap/extension-link @dnd-kit/core @dnd-kit/sortable \
  date-fns uuid dompurify @types/dompurify next-themes
```

---

## 🗂️ Data Types (types/index.ts)

```ts
export type Post = {
  id: string; // unique id, e.g. "post-001"
  title: string; // tiêu đề bài đăng
  content: string; // nội dung dạng HTML string (output từ Tiptap)
  summary?: string; // tóm tắt ngắn (optional, hiện ở card)
  topic: string; // topic id, e.g. "react", "system-design"
  tags?: string[]; // danh sách tag, e.g. ["hook", "performance"]
  createdAt: string; // ISO date string, e.g. "2024-03-18T09:00:00Z"
  updatedAt?: string; // lần cập nhật gần nhất (optional)
};

export type Topic = {
  id: string; // slug, e.g. "react"
  label: string; // tên hiển thị, e.g. "React"
  color?: string; // hex color cho badge, e.g. "#3B82F6"
  order: number; // thứ tự sắp xếp khi edit
};
```

---

## 📄 Pages

### `pages/index.tsx` — Trang danh sách bài đăng

```ts
type HomePageProps = {
  posts: Post[]; // danh sách tất cả bài đăng (đã sort mới → cũ)
  topics: Topic[]; // danh sách topic để render filter chips
};
```

**Behavior:**

- Hiển thị `<SearchBar>` ở trên cùng
- Hiển thị `<TopicFilter>` để lọc theo topic
- Render danh sách `<PostCard>` (sort: `createdAt` DESC)
- Khi search → filter posts theo `title` (case-insensitive)
- Khi chọn topic → filter posts theo `topic`
- Search + topic có thể kết hợp

---

### `pages/posts/[id].tsx` — Trang chi tiết bài đăng

```ts
type PostDetailPageProps = {
  post: Post; // bài đăng hiện tại
  relatedPosts: Post[]; // tối đa 3 bài cùng topic
};
```

**Behavior:**

- Render Markdown content (dùng `react-markdown` hoặc `next-mdx-remote`)
- Hiển thị `createdAt`, `topic`, `tags`
- Có nút "← Quay lại" về trang chủ
- Sidebar hoặc bottom: danh sách `relatedPosts`

---

### `pages/admin/index.tsx` — Trang quản lý bài đăng & topic

```ts
type AdminPageProps = {
  posts: Post[]; // toàn bộ bài đăng
  topics: Topic[]; // toàn bộ topic
};
```

**Behavior:**

- Danh sách bài đăng dạng bảng (title, topic, createdAt, actions)
- Nút "Thêm bài mới" → mở `<PostFormModal>`
- Nút "Sửa" / "Xóa" cho từng bài
- Tab hoặc section riêng để quản lý topic (thêm, đổi tên, kéo thả thứ tự)

---

## 🧩 Components

### `<Header>` — Thanh điều hướng trên cùng

```ts
type HeaderProps = {
  title?: string; // tên trang, default: "Kho Kiến Thức"
  showAdminLink?: boolean; // hiển thị link "Quản lý" → /admin, default: true
};
```

**Hiển thị:**

- Bên trái: tên trang (`title`), click → về trang chủ `/`
- Bên phải: link "Quản lý" (nếu `showAdminLink = true`) + nút switch theme

**Dark mode switch:**

- Dùng `useTheme()` từ `next-themes`
- Icon mặt trời (☀️) khi đang ở light mode, icon mặt trăng (🌙) khi dark mode
- Click toggle giữa `"light"` và `"dark"`
- `next-themes` tự lưu vào localStorage, tự restore khi reload trang

**Setup `next-themes` trong `app/layout.tsx`:**

```tsx
import { ThemeProvider } from "next-themes";

export default function RootLayout({ children }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <Header />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
```

**Lưu ý:** Tailwind cần bật dark mode theo class. Thêm vào `tailwind.config.ts`:

```ts
darkMode: "class";
```

---

### `<PostCard>` — Card hiển thị 1 bài đăng

```ts
type PostCardProps = {
  post: Post;
  onClick?: () => void; // navigate to post detail
};
```

**Hiển thị:**

- `title` (heading)
- `summary` hoặc 120 ký tự đầu của `content`
- `createdAt` dạng "18 tháng 3, 2024"
- `topic` badge (màu theo `Topic.color`)
- `tags` nếu có (dạng chip nhỏ)

---

### `<SearchBar>` — Ô tìm kiếm theo title

```ts
type SearchBarProps = {
  value: string; // giá trị hiện tại
  onChange: (value: string) => void;
  placeholder?: string; // default: "Tìm kiếm bài đăng..."
};
```

**Behavior:**

- Debounce 300ms trước khi trigger filter
- Nút clear (×) khi có text
- Focus vào ô khi nhấn `/` (shortcut)

---

### `<TopicFilter>` — Bộ lọc theo topic dạng chips

```ts
type TopicFilterProps = {
  topics: Topic[];
  selectedTopicId: string | null; // null = "Tất cả"
  onChange: (topicId: string | null) => void;
};
```

**Hiển thị:**

- Chip "Tất cả" luôn đầu tiên
- Chips cho từng topic, highlight chip đang chọn
- Scroll ngang nếu quá nhiều topic

---

### `<PostFormModal>` — Form thêm / sửa bài đăng

```ts
type PostFormModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<Post, "id" | "createdAt">) => void;
  initialData?: Partial<Post>; // nếu có → chế độ Edit
  topics: Topic[]; // để render dropdown chọn topic
};
```

**Fields:**

- `title` — text input, required
- `topic` — select dropdown, required
- `tags` — text input, nhập cách nhau bằng dấu phẩy
- `summary` — textarea ngắn (optional)
- `content` — textarea lớn (Markdown), required
- Nút "Lưu" và "Hủy"

---

### `<TopicManager>` — Quản lý danh sách topic (trong Admin)

```ts
type TopicManagerProps = {
  topics: Topic[];
  onAdd: (label: string) => void;
  onRename: (id: string, newLabel: string) => void;
  onDelete: (id: string) => void;
  onReorder: (reorderedTopics: Topic[]) => void; // sau khi kéo thả
};
```

**Behavior:**

- Danh sách topic có thể kéo thả để thay đổi thứ tự (dùng `@dnd-kit/core`)
- Inline edit tên topic (double-click)
- Xác nhận trước khi xóa topic có bài đăng

---

### `<DateBadge>` — Hiển thị thời gian bài đăng

```ts
type DateBadgeProps = {
  date: string; // ISO string
  format?: "relative" | "full";
  // "relative" → "3 ngày trước", "full" → "18 tháng 3, 2024"
};
```

---

### `<TagList>` — Danh sách tag nhỏ

```ts
type TagListProps = {
  tags: string[];
  onTagClick?: (tag: string) => void; // optional: click tag để filter
};
```

---

## 🗄️ Data Layer

### `lib/posts.ts` — Hàm đọc/ghi bài đăng

```ts
// Đọc tất cả bài đăng (sort mới → cũ)
getAllPosts(): Post[]

// Đọc 1 bài theo id
getPostById(id: string): Post | null

// Lấy bài liên quan (cùng topic, loại bài hiện tại)
getRelatedPosts(post: Post, limit?: number): Post[]

// Tìm kiếm theo title
searchPosts(query: string): Post[]

// Tạo bài mới
createPost(data: Omit<Post, "id" | "createdAt">): Post

// Cập nhật bài
updatePost(id: string, data: Partial<Post>): Post

// Xóa bài
deletePost(id: string): void
```

**Storage:** Bắt đầu với JSON file (`data/posts.json`). Sau có thể migrate sang SQLite hoặc Prisma.

---

### `lib/topics.ts` — Hàm đọc/ghi topic

```ts
getAllTopics(): Topic[]
createTopic(label: string): Topic
updateTopic(id: string, data: Partial<Topic>): Topic
deleteTopic(id: string): void
reorderTopics(ids: string[]): Topic[]   // cập nhật field `order`
```

---

## 🔌 API Routes (Next.js App Router hoặc Pages Router)

```
GET    /api/posts              → getAllPosts()
POST   /api/posts              → createPost(body)
GET    /api/posts/[id]         → getPostById(id)
PUT    /api/posts/[id]         → updatePost(id, body)
DELETE /api/posts/[id]         → deletePost(id)

GET    /api/topics             → getAllTopics()
POST   /api/topics             → createTopic(body)
PUT    /api/topics/[id]        → updateTopic(id, body)
DELETE /api/topics/[id]        → deleteTopic(id)
POST   /api/topics/reorder     → reorderTopics(body.ids)
```

---

## 📦 Dependencies gợi ý

```json
{
  "next": "^14",
  "react": "^18",
  "typescript": "^5",
  "tailwindcss": "^3",
  "@tiptap/react": "^2",
  "@tiptap/pm": "^2",
  "@tiptap/starter-kit": "^2",
  "@tiptap/extension-color": "^2",
  "@tiptap/extension-text-style": "^2",
  "@tiptap/extension-underline": "^2",
  "@tiptap/extension-image": "^2",
  "@tiptap/extension-link": "^2",
  "@dnd-kit/core": "^6",
  "@dnd-kit/sortable": "^8",
  "date-fns": "^3",
  "uuid": "^9",
  "dompurify": "^3",
  "@types/dompurify": "^3"
}
```

---

## 🗃️ Cấu trúc thư mục

```
/
├── data/
│   ├── posts.json
│   └── topics.json
├── lib/
│   ├── posts.ts
│   └── topics.ts
├── types/
│   └── index.ts
├── components/
│   ├── Header.tsx
│   ├── PostCard.tsx
│   ├── SearchBar.tsx
│   ├── TopicFilter.tsx
│   ├── PostFormModal.tsx
│   ├── TopicManager.tsx
│   ├── DateBadge.tsx
│   └── TagList.tsx
├── pages/
│   ├── index.tsx
│   ├── posts/[id].tsx
│   ├── admin/index.tsx
│   └── api/
│       ├── posts/index.ts
│       ├── posts/[id].ts
│       ├── topics/index.ts
│       ├── topics/[id].ts
│       └── topics/reorder.ts
└── styles/
    └── globals.css
```

---
