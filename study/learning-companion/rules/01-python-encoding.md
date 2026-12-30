---
description: Windows 环境下 Python 脚本必须加 PYTHONIOENCODING=utf-8 前缀，否则 CJK 和特殊 Unicode 字符报 GBK 编码错误
---

# Python 编码规则

Windows 环境下，所有 Python 命令必须加编码前缀：

```bash
PYTHONIOENCODING=utf-8 python script.py ...
```

## 原因

Windows 终端默认 GBK 编码。以下字符会导致 `UnicodeEncodeError`：
- CJK 中文
- Unicode 方块字符（`█` U+2588, `░` U+2591）
- 上标下标（`₀`, `₁`, `⁺`, `⁻`）
