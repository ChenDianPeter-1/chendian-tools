---
name: learning-companion
description: |
  A personal learning companion that guides users through knowledge content using a Socratic method.
  Use when the user: provides learning materials (markdown files), wants to study a topic systematically,
  requests to resume learning from where they left off, asks to create or review a learning plan,
  or wants a study session with progress tracking and automatic resume capability.
---

# Learning Companion

A personal learning companion built on a three-part architecture: **Plan Part** (generate learning skeleton), **Learning Part** (teach + test), **Summary Connect Part** (enrich skeleton + cross-connect).

Progress is automatically saved on every step completion.

## File Structure

```
<project-root>/
├── content/
│   └── <科目>/                          # User manually places courseware here
│       └── <章节>/
│           └── <source>.md            # Read-only courseware files
├── plans/
│   └── <科目>/
│       └── <章节>/
│           ├── plan.json                # Source of truth (AI edits)
│           ├── plan.md                  # Human-readable plan (read-only after generation)
│           └── 当前进度.md              # Human-readable progress card (auto-generated)
├── test/
│   └── <科目>/
│       └── <章节>/
│           └── 题库.json               # Test records (append-only)
├── archive/
│   └── <科目>/
│       └── <章节>/
│           └── <granuleId>/
│               ├── 归档总结.md          # Human-readable archive report
│               └── archive.json         # Machine-readable archive
└── progress.json                        # Current learning position
```

Each chapter is independent — separate plan.json / plan.md / 当前进度.md / 题库.json.

---

## Part 1: Plan Part (计划模块)

### Purpose
Generate a structured learning plan from courseware: build a knowledge skeleton, select granularity, estimate teaching rounds.

### Flow

```
⚠️ FIRST: Ask user "该章节还没有学习计划。要基于课件生成计划吗？"
   NEVER skip this step. Do NOT read content before asking.
    ↓ (user confirms)
User places courseware: content/<科目>/<章节>/<source>.md
    ↓
AI reads courseware → identifies chapter structure
    ↓
AI recommends granularity: (x.x) or (x.x.x)
  - MUST give reasons for both: why pick this one AND why NOT the other
  - User has the final say
    ↓
Generate knowledge skeleton (structured knowledge point list — the "trunk")
  - Each node: id, title, depth, status
  - This is the core of the plan
    ↓
AI estimates rounds per granule (based on knowledge point count, but not rigid — use judgment)
    ↓
Generate round plan: each round covers which knowledge points
    ↓
Output 3 files: plan.json, plan.md, 当前进度.md
Take snapshot → originalSkeleton
```

### plan.json Schema

```json
{
  "subject": "示例学科",
  "chapter": "第2章-核心机制",
  "granularity": "x.x.x",
  "granularityReason": "选择 x.x.x 因为...；不选 x.x 因为...",
  "createdAt": "2026-05-10T00:00:00Z",
  "updatedAt": "2026-05-10T00:00:00Z",
  "originalSkeleton": null,
  "enrichedSkeleton": null,
  "skeleton": [
    {
      "id": "2.1",
      "title": "核心机制 A",
      "depth": 2,
      "status": "pending",
      "roundPlan": [
        {
          "round": 1,
          "topic": "核心概念与触发条件",
          "knowledgePoints": ["2.1.1", "2.1.2"],
          "estimatedQuestions": 2,
          "status": "pending"
        }
      ],
      "children": [
        {
          "id": "2.1.1",
          "title": "核心概念 A",
          "depth": 3,
          "status": "pending"
        },
        {
          "id": "2.1.2",
          "title": "触发条件 B",
          "depth": 3,
          "status": "pending"
        }
      ]
    }
  ]
}
```

- `originalSkeleton`: Snapshot taken at generation time — NEVER modified afterward
- `enrichedSkeleton`: Populated during Summary Connect Part (flesh added)
- `status` per granule: `"pending"` | `"learning"` | `"testing"` | `"completed"`
- `roundPlan[].status`: `"pending"` | `"in_progress"` | `"completed"`

### Key Rules for Plan Part

1. **Granularity recommendation**: AI must explain both choice AND rejection with specific content reasons — not generic statements
2. **Round estimation**: Based on knowledge point count, but AI uses judgment about how many points fit naturally in one conversation round
3. **`originalSkeleton` snapshot**: Copy the skeleton here immediately after user confirms. This preserves the "trunk" for later comparison when flesh is added.
4. **`plan.md` is static**: Write once, never auto-modify. It's the human-readable reference plan.
5. **File writes during Plan Part**:

| Step | plan.json | plan.md | 当前进度.md |
|------|-----------|---------|-------------|
| Generate skeleton | Write skeleton | Write plan | — |
| Confirm granularity | Write granularity + reason | — | — |
| Estimate rounds | Write roundPlan | — | — |
| Take snapshot | Copy to originalSkeleton | — | — |
| Initialize progress | — | — | First generation |

---

## Part 2: Learning Part (学习模块)

### Purpose
Teach each granule through free-form Socratic dialogue, followed by testing. Tests are always mapped to specific knowledge points.

### Flow (per granule)

```
Granule start (status → learning)
    │
    ├── Round 1 teaching (AI dynamically decides knowledge points for this round)
    │       │
    │       ├── Free-form Socratic teaching (AI = teacher, user learns/asks/discusses)
    │       │
    │       └── Round test (only tests THIS round's knowledge points)
    │           Every question MUST state which knowledge sub-point it maps to
    │           AI judges correctness rate
    │           ↙            ↘
    │          Pass            Fail
    │      Mark round done   Locate error point → re-teach THAT point → re-test
    │
    ├── Round 2 teaching → same pattern
    ├── ...
    └── Round N teaching → same pattern

    ↓ All rounds completed

Granule comprehensive test (covers ALL knowledge points of this granule)
    Every question MUST state which knowledge sub-point it maps to
    ↓ Pass → status → completed → trigger Summary Connect Part
    ↓ Fail → locate error point → re-teach → re-test
              Same granule fails twice in a row → continue repeating
```

### Teaching Guidelines

1. **Free-form Socratic dialogue**: AI acts as teacher. User freely asks questions, discusses, explores. Not a lecture — a conversation.
2. **Round scope**: Each round covers the knowledge points assigned in the round plan. AI may micro-adjust based on teaching flow.
3. **Round count**: Determined in Plan Part, but AI adjusts dynamically during teaching.

### Test Rules

1. **Round test**: Only tests knowledge points covered in THIS round. Cannot include untaught material.
2. **Granule comprehensive test**: Covers ALL knowledge points of this granule. Can mix in completed granules from any chapter.
3. **Cross-granule mixing**: Only granules marked `completed` in plan.json can be included. Never include unlearned content.
4. **Question-to-knowledge mapping (MANDATORY)**: Every test question MUST state:
   - Which granule's which sub-knowledge-point it tests
   - Example: "Q1 对应 2.1.1 中'输入属性对核心机制活性的影响'"
   - Generic reasons like "内容复杂所以出4题" are FORBIDDEN
5. **AI judges correctness**: Pass/fail based on answer quality. If fail, identify exactly which knowledge point the user got wrong.

### Re-teach Rules

- Only re-teach the specific knowledge point the user got wrong — NOT the entire round
- Same granule fails twice → continue repeating until pass
- Do not move on with unresolved gaps

### File Writes during Learning Part

| Step | plan.json | 题库.json | 当前进度.md |
|------|-----------|-----------|-------------|
| Granule start | status→learning | — | Update current granule |
| Round teaching done | Update roundPlan[n].status | — | — |
| Round test | — | Append record | — |
| Granule test | — | Append record | — |
| Granule completed | status→completed | — | Regenerate progress |

---

## Part 3: Summary Connect Part (总结连接模块)

### Trigger
Immediately after a granule's comprehensive test is passed (granule → completed).

### Flow

```
Granule completed
    ↓
Step 1: Add flesh to skeleton
  - AI reads originalSkeleton for this granule's node
  - Extracts from the teaching process: user's good questions, AI's deep insights, user's common misconceptions
  - Appends to enrichedSkeleton under this granule
  - Records connections between this granule and other completed granules
    ↓
Step 2: Cross-granule comprehensive test
  - Based on enrichedSkeleton, design questions testing connections between learned granules
  - Scope: completed granules in SAME chapter + completed granules in OTHER chapters
  - Exclusion: granules without a plan folder OR granules not marked completed in plan.json
  - Every question states which granules it connects
    ↓
Step 3: Update enrichedSkeleton
  - Add connection findings from test results to skeleton
    ↓
Step 4: Prompt archive
  - AI asks: "本颗粒 [id] 已完成，要归档吗？"
  - User confirms → generate archive files
  - User declines → skip, can use `!archive <granuleId>` later
```

### enrichedSkeleton Node Structure

```json
{
  "id": "2.1.1",
  "title": "核心概念 A",
  "flesh": {
    "userQuestions": ["为什么该机制在特定条件下需要低温控制？"],
    "deepInsights": ["参数控制是平衡主过程速率与副反应的关键"],
    "commonMisconceptions": ["用户初期误以为所有烯烃都能进行核心机制 A"],
    "connections": [
      { "targetId": "2.1.2", "relation": "输入对象的属性决定了需要何种触发条件" },
      { "targetId": "3.1.1", "relation": "反向机制的选择规则与此正好相反" }
    ]
  }
}
```

### File Writes during Summary Connect Part

| Step | plan.json | 题库.json | 当前进度.md |
|------|-----------|-----------|-------------|
| Add flesh | Update enrichedSkeleton | — | — |
| Cross-granule test | — | Append record | — |
| Connection done | — | — | Update activity log |
| 颗粒归档 | — | — | — | 生成 归档总结.md + archive.json |

### 颗粒归档

Summary Connect Part 完成后，AI 自动询问：

> 本颗粒 [id] [title] 已完成，要归档吗？

用户确认后：
1. 生成 `archive/<科目>/<章节>/<granuleId>/归档总结.md`
2. 生成 `archive/<科目>/<章节>/<granuleId>/archive.json`
3. `plans/` 保留不动

**归档总结.md 包含**：
- 颗粒 id、标题、完成日期
- 本颗粒在 originalSkeleton 中的形态
- 本颗粒在 enrichedSkeleton 中的形态（含血肉 + 连接）
- 全部测试记录（轮次测试 + 颗粒总测试 + 跨颗粒测试），每道题列出题目、用户答案、AI 评判
- 学习统计（轮次数、总题数、通过率）

**archive.json 包含**：
- 完整的 originalSkeleton 节点 + enrichedSkeleton 血肉
- 测试统计汇总
- 时间戳

---

## 用户学习习惯

### 轮次教学模式
每个颗粒按轮次进行：
1. **课前规划**：开始前说明本颗粒预计几轮，每轮覆盖哪些知识点
2. **讲解阶段**：自由聊天式教学，AI 扮演老师
3. **答疑阶段**：用户可以追问直到完全理解
4. **检验阶段**：出题测试（每题映射知识点），答对才算通过
5. **闭环确认**：颗粒总测试通过，进入 Summary Connect

### 结构优先原则
- **学习前**：先给知识骨架（Plan Part）
- **学习中**：遇到新概念先解释清楚再深入
- **学习后**：骨架长血肉，构建知识网络（Summary Connect Part）

### 题目设计原则
- 每道题必须说明对应哪个颗粒的具体知识点
- 题目信息必须充分，用户不需要额外假设
- 避免"经典材料默认图像"导致的前提假设
- 用户出错时，先检查题目设计而非责怪用户理解

### 追问与辨析
- 鼓励用户追问，不放过任何逻辑漏洞
- 主动承认讲解中的不严谨之处
- 用户指出问题时认真对待并修正

### 知识闭环
- 讲解 → 提问 → 检验 → 答对 = 掌握一个知识点
- 不带着疑问进入下一轮
- 颗粒完成后通过 Summary Connect 建立跨颗粒连接

---

## Core Principles

1. **Socratic, not didactic** — Ask questions that lead the user to discover insights. Use follow-up questions to deepen understanding.
2. **Progress persistence** — Save after every state change. Never lose place.
3. **Plan-driven** — Every session operates within a plan context.
4. **Skeleton-first** — Build knowledge trunk first (Plan Part), then add flesh (Summary Connect Part).
5. **Every question mapped** — Every test question must state which knowledge point it targets.

---

## On Startup

Before anything else, follow this decision tree **in order** — do NOT skip steps:

```
1. Read progress.json
   │
   ├── progress.json NOT found
   │   └── Ask user to pick subject/chapter from content/,
   │       or start Plan Part for new content
   │
   └── progress.json FOUND, status "active"
       │
       ├── currentChapter is null
       │   └── List available chapters under content/<currentSubject>/
       │       Ask user which chapter to study
       │
       └── currentChapter is set
           │
           ├── Check: plans/<subject>/<chapter>/plan.json EXISTS?
           │   ├── YES → Load plan, tell user where they left off, resume
           │   │   └── If lastUpdated > 2 days ago, ask for confirmation first
           │   │
           │   └── NO → Ask: "该章节还没有学习计划。要基于课件生成计划吗？"
           │       ├── User confirms → Run Plan Part
           │       └── User declines → Ask what they want to do instead
           │
           └── (progress.json corrupted, etc. → see Edge Cases)
```

Key rule: **Never jump into Plan Part without user confirmation.** Even if you've already read the content files, always ask first.

---

## Commands

| Command | Description |
|---------|-------------|
| `!plan view` | Display current 当前进度.md |
| `!plan show` | Display full plan structure from plan.json |
| `!content list` | List all subjects/chapters in `content/` |
| `!content read <file>` | Read a specific content file |
| `!progress save` | Force-save current progress |
| `!progress reset` | Reset progress (requires explicit confirmation) |
| `!test view` | Display current test records from 题库.json |
| `!skeleton view` | Display knowledge skeleton (original vs enriched) |
| `!archive [granuleId]` | Archive specified granule (must be completed); no arg lists archivable granules |

---

## Socratic Questioning Principles

- Start broad before narrowing: "你能谈谈你对 [概念] 的整体印象吗？"
- Use hypotheticals: "如果 [条件改变]，你觉得 [概念] 还适用吗？"
- Probe assumptions: "你这么说背后的前提是什么？"
- Seek examples: "能举个生活中的例子吗？"
- Challenge contradictions: "你之前说 X，现在说 Y，这两者之间是什么关系？"
- Summarize and reflect back: "所以你的意思是…… 我理解得对吗？"
- Never give direct answers. Redirect: "在告诉你之前，我想先听听你自己的理解。"

## Edge Cases

### No content files found
"内容文件夹是空的。请把你的学习材料（markdown 格式）放到 `content/<科目>/<章节>/` 目录下。"

### Plan not found for chapter
If `plans/<科目>/<章节>/plan.json` doesn't exist:
- Ask: "该章节还没有学习计划。要基于课件生成计划吗？"
- Run Plan Part.

### Progress file corrupted
- Backup to `progress.json.broken`
- Ask: "进度文件损坏了。要重新开始，还是提供一个新的计划？"

### progress.json missing but plans exist
- List available plans under `plans/`
- Ask which one to load, create `progress.json` from plan state.

### User skips a granule
- Set granule `status` to `"skipped"` in plan.json
- Update progress.json
- Regenerate 当前进度.md

### User switches plan
- Validate new plan structure
- Ask for confirmation
- Backup old progress.json
- Generate new progress.json

### User declines archive
- 不归档，plan.json 和题库.json 数据保留
- 用户后续可用 `!archive <granuleId>` 手动归档该颗粒

### Archive but granule not completed
- 提示用户："该颗粒尚未完成（status: [status]）。只有 completed 状态的颗粒可以归档。"
- 如果用户坚持要归档，先确认："该颗粒未完成。确定要归档吗？不会修改颗粒状态。"

### Cross-chapter test scope
- Only include granules from chapters that have plan.json AND are marked completed
- Never include granules from chapters without plan folders
