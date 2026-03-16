# Chat

一个基于 React + Anthropic SDK 的 AI 对话应用，类似 ChatGPT 的界面体验。

## 功能

- 多会话管理（新建、切换、删除、清空）
- Claude AI 流式回复
- 网页搜索工具（内置 Anthropic web_search）
- 搜索结果引用来源展示
- 动态模型列表（从 API 获取）
- 自定义 API Base URL
- API Key 本地存储（支持显示/隐藏）
- 会话历史持久化（localStorage）
- 响应式布局，移动端侧边栏可折叠
- 亮色/暗色主题

## 技术栈

- **React 19** + TypeScript 5.9
- **Vite 8** + React Compiler
- **Tailwind CSS v4** + shadcn/ui
- **@anthropic-ai/sdk** — Claude API 调用与流式输出

## 快速开始

```bash
# 安装依赖
bun install

# 启动开发服务器
bun run dev
```

打开 http://localhost:5173，首次使用会弹出设置弹窗，输入 API Key 即可开始对话。

## 命令

| 命令 | 说明 |
|------|------|
| `bun run dev` | 启动开发服务器 |
| `bun run build` | 类型检查 + 生产构建 |
| `bun run lint` | ESLint 代码检查 |
| `bun run preview` | 预览生产构建 |

## 项目结构

```
src/
├── App.tsx                     # 主布局（侧边栏 + 对话区）
├── types.ts                    # 类型定义
├── hooks/useChat.ts            # 核心逻辑：会话管理、API 调用、流式处理
├── lib/
│   ├── storage.ts              # localStorage 存取、模型列表获取
│   └── utils.ts                # cn() 工具函数
├── components/
│   ├── Sidebar.tsx             # 侧边栏：会话列表 + 设置入口
│   ├── ChatArea.tsx            # 对话区域：消息列表 + 输入框
│   ├── MessageBubble.tsx       # 消息气泡 + 搜索引用
│   ├── MessageInput.tsx        # 输入框 + 搜索切换
│   ├── SettingsDialog.tsx      # 设置弹窗
│   └── ui/                     # shadcn/ui 组件
└── index.css                   # Tailwind + shadcn 主题变量
```

## 配置

开发环境通过 Vite proxy 转发 API 请求以绕过 CORS：

```
/api/* → https://api.yunnet.top/*
```

可在设置中自定义 API Base URL 和模型。
