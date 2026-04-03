# Master Issues List — knowledge-blog
> Generated: 2026-04-03 | Deep review across 5 domains (data layer, API, state, editor/forms, display)

---

## CRITICAL (5 issues — có thể gây mất data hoàn toàn)

| ID | File | Issue |
|----|------|-------|
| C-1 | `lib/posts.ts`, `lib/topics.ts`, tất cả API routes | **Race condition** — read-modify-write không atomic. ~~CRITICAL~~ → **LOW** với personal blog: sync I/O + single process + single user làm risk gần bằng 0. Chỉ thành real risk khi deploy serverless multi-instance. |
| C-2 | `lib/posts.ts`, `lib/topics.ts` | **Partial write** — `writeFileSync` không dùng write-to-temp-then-rename, file bị corrupt nếu bị interrupt giữa chừng. Tương tự C-1: risk thấp với local single-process. |
| C-3 | `components/AdminClient.tsx:42,50,57` | **Không check `res.ok`** trước `res.json()` trên create/update/delete → corrupt state (error payload được cast thành Post) |
| C-4 | `lib/posts.ts:7-14`, `lib/topics.ts:8-15` | **Silent swallow errors trong read** → `catch { return [] }` → `writePosts([])` xóa sạch toàn bộ data khi file bị corrupt |
| C-5 | `app/api/topics/reorder/route.ts:6-12` | **Empty array ids xóa sạch toàn bộ topics** — chỉ check `Array.isArray(ids)`, không check `ids.length > 0` |

---

## HIGH (14 issues — bugs rõ ràng ảnh hưởng đúng/sai)

| ID | File | Issue |
|----|------|-------|
| H-1 | tất cả API catch blocks | **Error detail leak** — `String(e)` expose internal file paths và resource IDs ra client |
| H-2 | `lib/posts.ts:10`, `lib/topics.ts:11` | **No runtime validation** — `JSON.parse(raw) as Post[]` không validate shape, runtime errors rải rác downstream |
| H-3 | `lib/posts.ts:20-24` | **Date sort NaN** — `new Date(invalid).getTime()` = NaN, sort undefined behavior khi `createdAt` corrupt |
| H-4 | `lib/topics.ts:31` | **Order conflict** — `createTopic` dùng `topics.length` cho order, bị lệch sau khi delete |
| H-5 | `lib/topics.ts:49-51` | **Orphaned posts** — `deleteTopic` không cascade, posts vẫn giữ topic ID đã xóa |
| H-6 | `lib/topics.ts:53-62` | **reorderTopics silently drops topics** — topics không có trong `ids` array bị xóa khỏi file |
| H-7 | `lib/posts.ts:51-65`, `lib/topics.ts:37-47` | **`Partial<T>` spread overwrite với `undefined`** — `{ title: undefined }` xóa title trong storage |
| H-8 | `app/api/posts/route.ts:13-21` | **Không validate required fields trên POST /posts** — có thể tạo post thiếu title/content/topic |
| H-9 | `app/api/posts/[id]/route.ts`, `topics/[id]/route.ts` | **Sai HTTP status** — not found trả 400 thay vì 404; delete trả 204 khi ID không tồn tại |
| H-10 | `components/TiptapEditor.tsx:77` | **Content không sync khi `value` prop thay đổi** — edit bài thứ 2 hiển thị content bài thứ 1, "Lưu" overwrite thành rỗng |
| H-11 | `components/PostFormModal.tsx:80` | **Empty content validation bypass** — `"<p></p>".trim()` truthy, submit được bài trắng |
| H-12 | `components/AdminClient.tsx:29-31`, `hooks/useTopics.ts:11` | **State không re-sync sau `router.refresh()`** — `useState(initialProps)` chỉ init 1 lần, không update khi props thay đổi |
| H-13 | `components/AdminClient.tsx:40-60` | **Double-submit risk** — không có loading guard, user có thể submit nhiều lần tạo duplicates |
| H-14 | `components/DateBadge.tsx:14-15` | **Visible flash** — initial state hardcode "full" format dù prop là "relative", gây layout shift |

---

## MEDIUM (15 issues)

| ID | File | Issue |
|----|------|-------|
| M-1 | `app/api/topics/route.ts:14` | `label` validation không block `""` hoặc `"   "` (whitespace) |
| M-2 | `app/api/topics/route.ts` | `color` field không validate format (bất kỳ string nào được chấp nhận) |
| M-3 | `app/api/topics/[id]/route.ts` | Thiếu GET endpoint cho single topic — inconsistent với posts API |
| M-4 | `lib/posts.ts:26-28,54,67` | Inconsistent "not found" handling: `getPostById` → null, `updatePost` → throw, `deletePost` → silent success |
| M-5 | `lib/posts.ts:40-49` | `createPost` không validate topic tham chiếu existing topic ID |
| M-6 | `components/PostFormModal.tsx:73` | `useEffect` depend vào `topics` array reference — form reset khi parent re-render với array mới (data loss khi đang nhập) |
| M-7 | `components/PostFormModal.tsx:68` | Default topic `""` khi topics chưa load, race condition nếu modal mở trước topics fetch xong |
| M-8 | `hooks/useTopics.ts:14-15` | `add` dùng `topics.length` cho optimistic order — concurrent adds cùng order value |
| M-9 | `hooks/useTopics.ts:35-38,58-60` | Snapshot race condition khi rename/remove nhanh liên tiếp |
| M-10 | `components/AdminClient.tsx:94,109` | Post có topic bị xóa hiển thị raw UUID thay vì fallback label |
| M-11 | `components/SearchBar.tsx:27-29` | `onChange` trong debounce dependency — debounce reset mỗi khi caller re-render với arrow function mới |
| M-12 | `components/TagList.tsx:14`, `TopicManager.tsx:86` | `<button>` thiếu `type="button"` — nguy hiểm trong form context |
| M-13 | `components/Header.tsx:41-50` | Theme toggle ẩn hoàn toàn trước mount → CLS (layout shift) |
| M-14 | tất cả API catch blocks | Catch-all trả 400 cho mọi lỗi, kể cả server/filesystem errors (đúng là 500) |
| M-15 | `components/PostFormModal.tsx:81` | Tag không normalize (lowercase, no spaces) — `"React"` và `"react"` là 2 tag khác nhau |

---

## LOW (13 issues — style / minor UX)

| ID | File | Issue |
|----|------|-------|
| L-1 | `lib/posts.ts:1` vs `lib/topics.ts:3` | Import `crypto` không nhất quán (global vs named import) |
| L-2 | `types/index.ts:6` | `Post.topic: string` thay vì `Topic['id']` — không có type-level FK |
| L-3 | `lib/topics.ts:25` | `createTopic` dùng inline type thay vì `Omit<Topic, "id" \| "order">` — inconsistent với `createPost` |
| L-4 | `lib/topics.ts:22-23` | `getAllTopics` sort không guard `order` là NaN |
| L-5 | `app/api` | Response envelope không nhất quán: success trả raw object, error trả `{ error: string }` |
| L-6 | `app/layout.tsx:17` | Typo: `"Knowlegde blog"` thiếu chữ `"e"` → `"Knowledge blog"` |
| L-7 | `components/Header.tsx:47` | `aria-label="Toggle dark mode"` tiếng Anh trong UI tiếng Việt |
| L-8 | `components/HomeClient.tsx:21`, `AdminClient.tsx:37` | `topicMap` thiếu `useMemo` |
| L-9 | `components/HomeClient.tsx:50-55` | Tag filter dismiss button thiếu `aria-label` rõ ràng |
| L-10 | `components/TiptapEditor.tsx:57` | `type UrlDialog` định nghĩa ở file scope thay vì trong component |
| L-11 | `components/PostCard.tsx:55` | `updatedAt` không hiển thị trên card |
| L-12 | `components/TopicFilter.tsx` | Không có empty state khi `topics` rỗng |
| L-13 | `app/page.tsx:6` | `Home()` không `async` — fragile nếu data functions migrate sang async |
| L-14 | `components/PostFormModal.tsx:42` | `<label>` thiếu `htmlFor` — click label không focus input, accessibility broken |
| L-15 | `components/PostFormModal.tsx:172` | Submit button chỉ disabled khi `saving`, không reflect invalid form state — click không có gì xảy ra, không có feedback |
| L-16 | `components/TiptapEditor.tsx:250` | Cancel button không reset `error` state — lần mở dialog sau hiển thị error từ lần trước |

---

## Thống kê tổng

| Severity | Count |
|----------|-------|
| CRITICAL | 5 |
| HIGH | 14 |
| MEDIUM | 15 |
| LOW | 13 |
| **TOTAL** | **47** |

---

## Priority fix order

1. **C-4 trước** — silent swallow errors dẫn đến data wipe (nguy hiểm nhất)
2. **C-5** — empty array reorder xóa sạch topics
3. **C-3** — AdminClient không check res.ok
4. **H-5, H-6** — orphaned posts, reorder drops topics
5. **H-10, H-11** — TiptapEditor content sync + empty validation
6. **H-12** — state không re-sync sau router.refresh()
7. **H-8** — API missing required field validation
8. **H-1, M-14** — error leak + wrong status codes
