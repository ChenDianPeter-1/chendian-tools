---
name: learning-plan-creator
description: Generate, refine, and organize learning plans as usable study artifacts. Use this skill whenever the user asks for a 学习计划, 通关计划, 复习计划, 考试计划, chapter roadmap, checklist-based study tracker, or wants to turn confirmed教材、章节结构、课程资料 into a persistent plan file. In this workspace, use it especially for creating HTML or Markdown plan files under `plans/`, organizing HTML or Markdown outputs cleanly.
---

# Learning Plan Creator

Create practical learning-plan files that the user can actually study from, not only read once. Favor checkable progress, concrete pass criteria, and reusable local files.

## First Read

Before drafting in a local workspace, inspect these locations when present:

- `plans/` for existing generated plans and naming conventions.
- `templates/` if the user needs a simple input form.
- `references/plan-format.md` in this skill for the expected output structure.

If the user provides an external chat link but also says the generated files are local, treat the local files as the source of truth. Mention if the link could not be opened and continue from the local artifacts.

## Intent Capture

Do not generate a subject-specific plan from vague or guessed inputs. 知之为知之，不知为不知: if any required input is unknown or uncertain, ask the user before drafting.

Confirm these fields explicitly:

- Subject or course name.
- Textbook or source material.
- Chapter/module structure to cover.
- Checklist granularity.
- Target, such as exam pass, high score, project completion, or conceptual mastery.
- Time budget and deadline, if scheduling is required.
- Current level and known weak spots.
- Desired output: HTML tracker, Markdown plan, or both.

Do not write "reasonable assumptions" for missing learning content. If the user has not confirmed the textbook, chapter structure, scope, or granularity, pause and ask concise questions.

## Textbook And Structure Confirmation

Before creating content, establish the source of truth for the教材/课程结构. Ask the user which path they want:

1. User specifies a textbook or course material directly.
2. User provides the table of contents, syllabus, screenshots, PDFs, or notes.
3. User asks the agent to search for likely教材/章节结构 first, then the user confirms which one to use.

If searching for textbooks or course structures is needed, use current sources and report candidates with enough detail for the user to choose. Do not silently pick a textbook from memory. Do not treat temporary chat transcripts as long-term requirements; use them only as immediate context if the user explicitly says to.

The plan may only proceed after the user confirms:

- which教材/source to use;
- which chapters/modules are in scope;
- what checklist granularity is desired;
- whether the output should be HTML, Markdown, or both.

For a large new plan, prefer this sequence:

1. Confirm the scope and difficulty first.
2. Draft one representative section at full checklist granularity.
3. Let the user approve the granularity.
4. Generate or update the full plan.

This matters because the user prefers concrete, checkable plans, but does not want an overlong checklist that becomes tiring.

## Default Output

Save generated plans under:

```text
plans/<subject-slug>/<plan-slug>/
```

Create these files when useful:

- `index.html`: standalone interactive tracker with local progress saving.
- `plan.md`: readable and easy-to-edit plan.
- `source-notes.md`: sources, confirmed inputs, open questions, and change notes.

Use ASCII filenames for folder slugs when possible. Chinese titles inside the files are fine.

## Plan Shape

A strong plan should include:

1. A clear title and target difficulty.
2. A short usage rule section.
3. A chapter or module navigation overview.
4. For each chapter/module:
   - learning focus;
   - sections or granules;
   - what to learn;
   - knowledge-point checklist;
   - pass criteria;
   - question-type or task checklist;
   - final pass standard.
5. A final study log area for unresolved questions and next-session prompts.

For exam-oriented subjects, phrase pass criteria as observable behavior:

- "Can explain..."
- "Can distinguish..."
- "Can calculate..."
- "Can draw..."
- "Can solve..."
- "Can identify common traps..."

Avoid vague items like "understand this chapter" unless they are immediately decomposed into concrete checks.

Use this default section order:

```text
小节
├── 要学什么
├── 知识点通关清单
├── 过关标准
├── 题型通关清单 / 任务通关清单
└── 最终过关标准
```

The main progress count should be based on concrete knowledge-point and task items, not vague chapter-level completion.

For any named subject, do not assume a default textbook or chapter range. Ask the user to specify the textbook/material, provide its structure, or approve a search for candidate教材.

## HTML Tracker Requirements

When generating `index.html`, make it standalone:

- Inline CSS and JavaScript.
- No network dependency.
- Works by opening the file directly in a browser.
- Uses `localStorage` to save checkbox progress and notes.
- Has chapter progress, total progress, expand/collapse controls, and print/export support.
- Includes a notes area for "next time ask GPT" and unresolved questions.

Include chapter navigation, section cards, a progress dashboard, and per-section checklists.

Keep the visual style readable and calm. If updating an existing plan tracker, preserve its current visual skeleton, navigation, progress bars, and notes box unless the user asks for a redesign. Change content granularity and progress logic before changing appearance.

## Markdown Plan Requirements

When generating `plan.md`, preserve the same logical structure as the HTML:

```markdown
# [Title]

## 使用规则

## 总览

## 第X章 / 模块名

### X.1 小节名

#### 要学什么

#### 学到什么程度算过关

#### 需要会做的题型/任务

#### 通关检查项
- [ ] 【知识点】...
- [ ] 【题型】...

#### 最终过关标准
- [ ] 我能...
```

Use Markdown checkboxes so the plan can be reviewed without opening the HTML.

## Source Discipline

Use only the provided materials for subject-specific facts. If the source is incomplete:

- Ask for the missing source.
- Or create only a clearly labeled empty scaffold after the user approves that approach.

Do not invent textbook chapter contents, exam points, formulas, or course scope. Temporary chat records are not durable requirements unless the user explicitly promotes them into the skill or project rules.

## Update Existing Plans

When modifying an existing plan:

1. Read the existing `index.html`, `plan.md`, and `source-notes.md` first.
2. Preserve user progress notes when possible.
3. Keep filenames stable unless the user asks to rename.
4. Update `source-notes.md` with what changed and why.

## Suggested Test Prompts

Use these when evaluating or improving the skill:

- "根据我给的教材目录，生成一个两周考试通关计划，要有 HTML 勾选进度。"
- "我只有三天复习，把这份计划压缩成保底过关版，并保留重点题型。"
