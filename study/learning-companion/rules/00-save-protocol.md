---
description: 学习进度保存协议 —— 状态变更后必须立即同步写入 plan.json + progress.json + 当前进度.md + 题库.json，缺一不可
---

# 保存协议

学习进度变更后，必须在**同一条回复中**完成以下写入：

| # | 文件 | 操作 |
|---|------|------|
| 1 | `plans/<科目>/<章节>/plan.json` | 更新相关 granule 的 `status` / roundPlan 状态 / `updatedAt` 时间戳 |
| 2 | `progress.json` | 更新 `currentSubject` / `currentChapter` / `currentGranuleId` / `lastUpdated` |
| 3 | `plans/<科目>/<章节>/当前进度.md` | 从 plan.json 重新生成进度卡片 |
| 4 | `test/<科目>/<章节>/题库.json` | 测试记录追加写入（仅测试发生时） |

注意：`plans/<科目>/<章节>/plan.md` 在 Plan Part 生成后不再更新（静态文件）。

## 保存触发点

1. Granule 状态变更（`pending` → `learning` → `testing` → `completed`）—— 立即保存
2. Round 完成 —— 更新 roundPlan[n].status，保存 plan.json
3. 用户说 `!progress save` —— 立即保存
4. 用户跳转 granule / 切换章节 —— 立即保存
5. 测试完成 —— 写入题库.json
6. 会话结束前 —— 检查是否有未保存变更

## 保存确认

每次保存后，回复末尾必须输出：

> 进度已保存 — [科目] / [章节]：[百分比]%（[已完成]/[总] 颗粒）

## 失败处理

- 文件夹不存在时先创建文件夹再重试
- JSON 写入失败时停止操作并告知用户
- 题库.json 写入失败时告知用户并保留测试数据在回复中
