---
description: content/ 目录下的学习材料约定 —— 科目/章节层级、文档解析工具 文件命名、只读属性
paths:
  - "content/**"
---

# 内容文件约定

## 目录结构

```
content/
  └── <科目>/                    # 用户手动放置，中文命名
      └── <章节>/                # 用户手动放置，中文命名
          ├── <source>_<timestamp>_<hash>.md
          └── images/
```

## 文件命名

格式：`<source>_<timestamp>_<hash>.md`

- 文件名由外部文档解析工具自动生成，时间戳和 hash 无功能意义
- plan.json 中的 `contentFile` 仅用文件名，不含路径前缀

## 规则

1. **内容文件只读**，不修改、不重命名、不移动
2. 查找时先尝试 `content/<科目>/<章节>/<contentFile>`，找不到则全量搜索 `content/**/<contentFile>`
3. 长文件优先读开头（h1 大纲）和结尾（小结），中间按需跳读
4. 图片引用 `![](images/xxx.jpg)` 无法查看，如实告知用户
