# learning-companion（归档规则参考）

三段式学习伴侣规则：**Plan Part（生成知识骨架）→ Learning Part（分轮教学与测试）→ Summary Connect Part（骨架长血肉与跨颗粒连接）**。

## 目录内容

- [`SKILL-lecture-first.md`](./SKILL-lecture-first.md)：**先完整讲解、按需苏格拉底追问**版本（原位于 `.claude/skills/learning-companion/SKILL.md`）。
- [`SKILL-socratic-first.md`](./SKILL-socratic-first.md)：**自由苏格拉底对话优先**版本（原位于 `.agents/skills/learning-companion/SKILL.md`）。
- [`rules/`](./rules/)：5 份配套约束规则：
  - [`00-save-protocol.md`](./rules/00-save-protocol.md) — 状态变更后的同步保存铁律
  - [`01-python-encoding.md`](./rules/01-python-encoding.md) — Windows 终端 UTF-8 编码规则
  - [`content.md`](./rules/content.md) — 学习材料只读与目录层级约定
  - [`plans.md`](./rules/plans.md) — `plan.json` / `plan.md` / `当前进度.md` 结构约定
  - [`test.md`](./rules/test.md) — `题库.json` 追加写入与题目映射强制规则

## 两份 SKILL.md 差异对照

原仓库内两份 `SKILL.md` 并存且教学法存在明确冲突，本次**全部保留、不做覆盖**：

| 维度 | `SKILL-lecture-first.md` | `SKILL-socratic-first.md` |
| --- | --- | --- |
| 原位置 | `.claude/skills/learning-companion/SKILL.md` | `.agents/skills/learning-companion/SKILL.md` |
| 核心教学法 | **Lecture-first, Socratic on-demand**（禁止纯提问式教学） | **Socratic, not didactic**（自由对话引导发现） |
| 轮次流程 | 明确拆分 `Step 0` 课前大纲 → `1a` 完整教科书式讲解 → `1b` 入口选择（「追问讨论」/「继续下一个」）→ `1c` 开放追问（答不上来则回退换角度补讲）→ `Step 2` 轮次测试 | 简版循环：自由苏格拉底教学 → 轮次测试 → 未过定位补讲重测 |
| 一次讲解粒度 | 强制“一次一个子知识点，处理完追问再进下一个” | 未强制逐子点切分 |
| 适用情形 | 陌生硬核新课、概念密度高、不想在不知道前提下盲猜 | 已有一定基础、偏重思辨复习与主动回忆 |
| 已知内部张力 | frontmatter 描述与文末 `Socratic Questioning Principles` 仍保留旧句 *“Never give direct answers.”*，与 Part 2「禁止纯提问」存在残留冲突，审阅时需留意 | 前后理念一致，但缺少课前大纲与回退补讲细则 |

## 本次脱敏与删减说明

- **删减未搬运**：`content/` 课程教材、`plans/` 真实计划、`test/` 真实题库、`archive/` 归档成品、`progress.json` 个人进度、宿主私有设置文件、未落地的 `升级计划.md` 草稿、重复宿主入口 `AGENTS.md`/`CLAUDE.md` 与旧 Git 历史。
- **文本脱敏**：将示例 JSON 与教学样例中的真实学科、章节与专有名词替换为中性占位词；保留全部架构、流程、Schema 与规则逻辑全文。
