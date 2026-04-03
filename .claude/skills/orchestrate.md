---
description: Full pipeline orchestration — plan→explore→code→review→test. PM đọc skill này khi user chọn full pipeline.
---

# Skill: Orchestrate (Full Pipeline)

PM đọc skill này khi user chọn full pipeline. Thực hiện từng bước theo thứ tự.

> **QUAN TRỌNG**: Mỗi `@xxx` trong skill này = gọi **Agent tool** với `subagent_type: "xxx"`.
> KHÔNG đọc file agent rồi tự thực thi — phải dùng Agent tool để spawn subagent thật sự.
> Mỗi subagent chạy model riêng (theo khai báo trong agent file), có context window độc lập.

## Bước 1 — Explore (song song)

Gọi **Agent tool** đồng thời:
- `Agent(subagent_type: "explorer", prompt: "Map codebase liên quan đến: [task description]")`

Song song với đó, PM tự đọc:
- `.project-info/architecture.md` nếu tồn tại
- `.project-info/patterns.md` nếu tồn tại

## Bước 2 — Per-task loop

Với **mỗi task** trong spec (theo thứ tự, không song song):

```
┌─────────────────────────────────────────────────────────┐
│  Agent(subagent_type: "coder")                           │
│    input: spec task + explorer output + patterns.md      │
└──────────────────────────┬──────────────────────────────┘
                           ▼
┌─────────────────────────────────────────────────────────┐
│  Agent(subagent_type: "spec-reviewer")                   │
│    input: [code changes] + [original spec]               │
│    "Code đúng và đủ spec chưa?"                         │
└────┬──────────────────────────────┬─────────────────────┘
FAIL (≤3 lần)                     PASS
     │                              ▼
     │         ┌────────────────────────────────────────┐
     │         │  Agent(subagent_type: "reviewer")      │
     │         │    BLOCKER / MAJOR / MINOR             │
     │         └────┬───────────────────────────────────┘
     │         FAIL (≤3 lần)               PASS
     │              │                        ▼
     ▼              ▼                  task tiếp theo
  coder fix    coder fix
```

**Quy tắc:**
- Thứ tự bắt buộc: spec compliance TRƯỚC, quality SAU
- Mỗi loại review tối đa 3 vòng fix. Nếu vẫn fail → dừng, báo cáo PM
- Không chuyển task tiếp theo cho đến khi cả hai review PASS

## Bước 3 — Final verify

Sau khi tất cả tasks xong, gọi **đồng thời**:
- `Agent(subagent_type: "reviewer", prompt: "Final cross-task consistency review")`
- Bash: chạy test suite (`npm test` hoặc lệnh tương đương trong package.json)

Nếu fail:
- `Agent(subagent_type: "debugger", prompt: "[issues cụ thể]")`
- Fix → re-verify
- Tối đa 3 vòng. Nếu vẫn fail → báo cáo user, không tiếp tục

## Bước 4 — Báo cáo

PM tổng hợp kết quả từ tất cả sub-agents, trả về user theo format:

```
## Xong: [Feature/Task]

### Đã implement
- [x] Task 1
- [x] Task 2

### Changes
- `file.ts`: [mô tả]
- `file.test.ts`: [tests]

### Test results
- X tests passed

### Cần chú ý
[Nếu có warning hoặc follow-up]
```

## Model Routing

Model của mỗi subagent được khai báo trong `.claude/agents/[name].md` frontmatter.
`CLAUDE_CODE_SUBAGENT_MODEL` **không** được set trong settings.json — để mỗi agent tự dùng model của mình.

| Agent | Model | Lý do |
|-------|-------|-------|
| explorer | Haiku | Chỉ đọc, không cần mạnh |
| coder | Haiku | Volume cao, Haiku đủ cho implementation |
| spec-reviewer | Haiku | Pattern matching spec vs code |
| reviewer | Haiku | Structured checklist review |
| debugger | Sonnet | Root cause cần reasoning tốt hơn |
| solution-architect | Opus | Architectural decisions phức tạp |
