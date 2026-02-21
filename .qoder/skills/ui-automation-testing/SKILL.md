---
name: ui-automation-testing
description: 执行 UI 自动化测试，使用 Playwright MCP 模式进行页面交互、表单验证、3D 模型加载、端到端测试。当用户需要测试页面交互、验证功能、执行 E2E 测试或提到 Playwright 时使用。
---

# UI 自动化测试

使用 Playwright MCP 模式进行实时交互测试，通过无障碍树快照定位元素。

## 核心工具

| MCP 工具 | 用途 |
|----------|------|
| `browser_navigate` | 导航到指定 URL |
| `browser_snapshot` | 获取页面无障碍树快照 |
| `browser_click` | 点击元素（需提供 ref） |
| `browser_type` | 输入文本 |
| `browser_fill_form` | 批量填写表单 |
| `browser_select_option` | 下拉选择 |
| `browser_wait_for` | 等待文本出现/消失 |
| `browser_take_screenshot` | 截图保存 |
| `browser_console_messages` | 获取控制台日志 |
| `browser_network_requests` | 获取网络请求 |

## 元素定位

MCP 返回无障碍树快照，通过 `ref` 定位元素：

```yaml
- button "提交" [ref=e16]
- textbox "用户名" [ref=e20]
- link "首页" [ref=e9]
```

## 通用测试流程

```
- [ ] 1. browser_navigate 导航至目标页面
- [ ] 2. browser_snapshot 获取页面结构
- [ ] 3. 执行测试操作（点击/输入/选择）
- [ ] 4. browser_wait_for 等待响应
- [ ] 5. 验证结果（快照/日志/截图）
```

---

## 测试场景模板

### 页面导航测试
```
- browser_navigate(url)
- browser_snapshot 确认页面加载
- browser_click 点击导航链接
- browser_wait_for 等待目标页面文本
```

### 表单提交测试
```
- browser_snapshot 获取表单字段 ref
- browser_type 填写输入框
- browser_select_option 选择下拉项
- browser_click 点击提交按钮
- browser_wait_for 等待提交结果
```

### 异步加载测试
```
- browser_click 触发加载
- browser_console_messages 检查加载日志
- browser_wait_for 等待加载完成文本
- browser_snapshot 确认内容已加载
```

### 3D 模型加载测试
```
- browser_click 点击模型卡片
- browser_console_messages 检查日志:
  - "模型加载进度: 100%"
  - "模型加载成功"
- browser_take_screenshot 保存渲染截图
```

### API 交互测试
```
- browser_click 触发 API 调用
- browser_network_requests 检查请求状态
- browser_wait_for 等待响应展示
```

---

## 验证方法

| 验证类型 | 方法 |
|----------|------|
| 页面内容 | `browser_snapshot` 检查元素存在 |
| 控制台输出 | `browser_console_messages` 检查日志 |
| 网络请求 | `browser_network_requests` 检查状态 |
| 视觉效果 | `browser_take_screenshot` 截图对比 |

## 最佳实践

1. **操作前获取快照** - 确保拿到最新的元素 ref
2. **异步操作后等待** - 使用 `browser_wait_for` 等待响应
3. **关键步骤截图** - 保存测试证据
4. **检查控制台** - 异步加载必须验证日志

## 添加新测试场景

在上方「测试场景模板」区域添加新模板：

```
### [场景名称]测试
```
- 步骤 1
- 步骤 2
- 验证方法
```
```
