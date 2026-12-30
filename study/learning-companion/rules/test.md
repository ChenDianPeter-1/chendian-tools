---
description: test/ 目录下的题库文件约定 —— 题库.json 结构、追加写入、不可删除
paths:
  - "test/**"
---

# 题库文件约定

## 目录结构

```
test/
  └── <科目>/
      └── <章节>/
          └── 题库.json           # 测试记录（追加写入，不可删除）
```

## 题库.json Schema

```json
{
  "subject": "示例学科",
  "chapter": "第2章-核心机制",
  "records": [
    {
      "id": "rec_001",
      "granuleId": "2.1.1",
      "testType": "round",
      "round": 1,
      "question": "...",
      "mappedKnowledgePoint": "2.1.1 单体亲核性与聚合活性关系",
      "userAnswer": "...",
      "aiJudgment": "pass",
      "aiComment": "用户正确理解了输入属性的作用机制",
      "timestamp": "2026-05-10T10:00:00Z"
    }
  ]
}
```

## 字段说明

- `id`：唯一记录 ID，格式 `rec_NNN`
- `granuleId`：对应颗粒的 ID（如 "2.1.1"）
- `testType`：`"round"`（轮次测试）| `"granule"`（颗粒总测试）| `"cross"`（跨颗粒连接测试）
- `round`：仅 `testType: "round"` 时有值
- `mappedKnowledgePoint`：每道题必须说明对应哪个颗粒的具体知识子点
- `aiJudgment`：`"pass"` | `"fail"` | `"partial"`
- `aiComment`：AI 对用户答案的评语

## 规则

1. **追加写入**：新记录追加到 `records` 数组末尾，不覆盖已有记录
2. **不可删除**：测试记录是学习历史，不得删除或修改已有记录
3. **文件夹不存在时**：先创建 `test/<科目>/<章节>/` 文件夹再写入
4. **文件不存在时**：创建新文件并初始化结构
5. **题目映射强制**：`mappedKnowledgePoint` 字段不能为空，不能写泛泛的理由
