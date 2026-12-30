# learning-plan-creator（归档规则与空白模板）

用于规范“学习计划 / 复习通关表”生成的原创 Skill、格式契约与空白需求模板。原仓库中 `.claude` 与 `.codex` 两份规则文件字节完全一致，本目录仅保留一份。

## 目录内容

- [`SKILL.md`](./SKILL.md) — 需求采集、教材与章节确认、计划结构、HTML/Markdown 产物要求与来源纪律。
- [`references/plan-format.md`](./references/plan-format.md) — 计划目录契约、小节卡片字段、检查项前缀规范与 `source-notes.md` 模板。
- [`templates/plan-request-template.md`](./templates/plan-request-template.md) — 给用户填写的空白学习计划需求模板。

## 本次脱敏与删减说明

- **删减未搬运**：`books/` 教材原文、`plans/` 已生成的 4 份计划成品与索引、外部参考成品 HTML、重复的 `.codex/` 副本、宿主入口 `AGENTS.md` 与旧 Git 历史。
- **文本脱敏**：移除本机工作区绝对路径与参考成品文件名，并将示例检查项里的真实课程名替换为中性占位词。
