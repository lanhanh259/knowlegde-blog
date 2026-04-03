---
description: Task lifecycle protocol — ghi lại task khi bắt đầu, cập nhật trong quá trình, và chuyển trạng thái khi hoàn thành
---

# Skill: Task Tracking

Mỗi agent **bắt buộc** thực hiện lifecycle này. Đây là bộ nhớ dài hạn của project.

## Khi bắt đầu nhận task

Thêm entry vào `.project-manager/tasks/in-progress.md`:

```markdown
## [@agent-name] [Mô tả task ngắn gọn]
**Started:** YYYY-MM-DD HH:MM
**Assigned by:** PM
**Task:** [Chi tiết việc được giao]
**Context:** [Files/modules liên quan nếu đã biết]
```

## Trong quá trình làm

Cập nhật entry với thông tin thu thập được — đặc biệt khi:
- Tìm ra files/functions quan trọng cần biết
- Đưa ra decision kỹ thuật không rõ ràng
- Gặp issue hoặc blocker

```markdown
**Progress notes:**
- [HH:MM] Tìm thấy: ...
- [HH:MM] Quyết định: ...
- [HH:MM] Vấn đề: ...
```

## Khi hoàn thành

**Bước 1:** Xóa entry trong `.project-manager/tasks/in-progress.md`

**Bước 2:** Thêm vào `.project-manager/tasks/done.md`:

```markdown
## [@agent-name] [Mô tả task]
**Completed:** YYYY-MM-DD HH:MM
**Summary:** [Đã làm / tìm thấy / kết luận gì]
**Files changed/read:**
- `path/to/file.ts` — [lý do]
**Key findings:** [Điều quan trọng agent tiếp theo cần biết]
**Notes:** [Cảnh báo, tech debt, follow-up nếu có]
```

## Lưu ý

- `Write` tool trong agent **chỉ dùng để cập nhật `.project-manager/`** — không viết vào code
- Nếu task thất bại / bị block: ghi vào `.project-manager/knowledge/blockers.md` thay vì done.md
- Format thời gian: dùng `date '+%Y-%m-%d %H:%M'` nếu cần chính xác
