# Learning Plan File Format

This reference describes the preferred local artifact format for generated learning plans.

## Folder Contract

Each plan should live in its own folder:

```text
plans/<subject-slug>/<plan-slug>/
  index.html
  plan.md
  source-notes.md
```

`index.html` is the main usable artifact. `plan.md` is the editable content mirror. `source-notes.md` is the audit trail.

## Required Content Blocks

### Title Block

- Plan title.
- Source material.
- Target difficulty or outcome.
- Optional deadline and daily time budget.

### Usage Rules

Keep this short. Tell the learner how to use the plan:

- Learn the section.
- Check concrete knowledge points.
- Check required problem types.
- Record unresolved questions at the end.

### Overview

For multi-chapter plans, include:

- Chapter/module names.
- One-sentence focus for each chapter/module.
- Optional recommended order.

### Section Card

Each section should include:

- `要学什么`
- `知识点通关清单`
- `学到什么程度算过关`
- `需要会做的题型` or `需要完成的任务`
- `题型通关清单` or `任务通关清单`
- `最终过关标准`

Checklist items should be small enough to judge one by one.

For the user's preferred tracker style, avoid using only big checkboxes such as "本节已学完" or "核心概念已理解". Those can appear as summary language, but the real progress should be driven by knowledge-point and question-type items.

## Checklist Wording

Preferred prefixes:

- `【知识点】`
- `【题型】`
- `【方法】`
- `【输出】`
- `【复盘】`

Good examples:

- `【知识点】能说明条件 A 变化时核心状态随之改变的原因。`
- `【题型】能判断多分支案例中哪个条件优先满足。`
- `【方法】能先简化模型，再比较两端关键状态量。`

Weak examples:

- `学会核心概念 A。`
- `理解核心模块 B。`
- `复习这一章。`

## HTML Behavior

The HTML version should include:

- Total progress percentage.
- Per-chapter progress percentage when there are chapters.
- Checkbox persistence through `localStorage`.
- Notes persistence through `localStorage`.
- Expand all, collapse all, print/export PDF, and reset progress buttons.

Use a unique `STORAGE_PREFIX` for each generated plan, based on the subject and plan slug.

Progress should count concrete checklist items. A useful display is:

```text
第 2 章：已完成 18 / 42 个通关项
总进度：已完成 25 / 220 个通关项
```

For revisions of an existing tracker, preserve its visual skeleton unless the task is explicitly a redesign.

## Source Confirmation

Before writing subject-specific content, confirm the source of truth with the user.

Use one of these paths:

- The user specifies a textbook/course material.
- The user provides a table of contents, syllabus, notes, screenshots, PDFs, or chapter list.
- The user asks the agent to search for candidate教材/课程结构, then confirms which candidate to use.

Do not infer the textbook, chapter range, difficulty, or checklist granularity from a temporary transcript or an older example unless the user confirms it in the current task.

## Source Notes

`source-notes.md` should include:

```markdown
# Source Notes

## Sources Used

- ...

## User Goal

- ...

## Confirmed Inputs

- ...

## Open Questions

- ...

## User-Approved Scope

## Change Log

- YYYY-MM-DD: Created initial version.
```
