---
description: plans/ 目录下的学习计划结构约定 —— 科目/章节层级、plan.json schema、当前进度.md 生成规则
paths:
  - "plans/**"
  - "progress.json"
---

# 计划文件约定

## 目录结构

```
plans/
  └── <科目>/
      └── <章节>/
          ├── plan.json           # 单一事实源（AI 编辑）
          ├── plan.md             # 人看总计划（静态，生成后不更新）
          └── 当前进度.md          # 人看动态进度（自动生成）
```

## plan.json Schema 关键约束

- `subject` / `chapter` 必须匹配目录层级
- `granularity` 取值：`"x.x"` 或 `"x.x.x"`
- `granularityReason` 必须包含选与不选两方面的理由
- `skeleton` 中每个节点包含：`id`、`title`、`depth`、`status`、`roundPlan`、`children`
- granule `status` 取值：`pending` | `learning` | `testing` | `completed` | `skipped`
- `roundPlan` 中每轮包含：`round`、`topic`、`knowledgePoints`、`estimatedQuestions`、`status`
- `roundPlan[].status` 取值：`pending` | `in_progress` | `completed`
- `originalSkeleton` 在 Plan Part 生成时拍快照，此后绝不修改
- `enrichedSkeleton` 在 Summary Connect Part 中填入
- `updatedAt` 每次状态变更时更新
- `contentFile` 仅文件名，无路径前缀

## 当前进度.md 生成规则

- 完全从 plan.json 派生，禁止手动编辑
- 进度条 10 字符：`█` 已完成 / `░` 剩余
- 显示：当前位置（科目/章节/颗粒）、进度总览、最近动态
- 目标 < 50 行

## plan.md 生成规则

- 在 Plan Part 结束时一次性生成
- 内容：章节名、颗粒度选择及理由、知识骨架树、预估轮次
- 生成后不自动更新（用户可手动要求刷新）

## 常见错误

- 不要在 当前进度.md 中直接改进度 —— 改 plan.json 后重新生成
- 不要遗漏 granule 的 `status` 字段
- 不要忘记更新 `updatedAt`
- 不要修改 `originalSkeleton` —— 它是历史快照
