# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- **Dev server**: `bun run dev` (Vite, serves at localhost:5173)
- **Build**: `bun run build` (runs `tsc -b && vite build`)
- **Lint**: `bun run lint` (ESLint flat config)
- **Preview production**: `bun run preview`

Package manager is **bun** (see `bun.lock`).

## Architecture

React 19 + TypeScript 5.9 chat application using the Anthropic SDK for AI conversations.

### Key layers

- **`src/hooks/useChat.ts`** — Central state management. Manages conversations, messages, streaming API calls (with AbortController), web search tool integration, and citation extraction. All conversation state flows from this hook.
- **`src/lib/storage.ts`** — Persistence layer. All settings (API key, base URL, model, web search toggle) and conversation history stored in localStorage. Also handles fetching the model list from `/v1/models`.
- **`src/types.ts`** — Shared interfaces: `Message`, `Conversation`, `SearchCitation`.

### API proxy

In development, all API requests go through Vite's proxy (`/api` → `https://api.yunnet.top`) configured in `vite.config.ts` to avoid CORS. The `getProxyUrl()` function in storage.ts returns `http://localhost:5173/api` in dev and the real base URL in production.

### UI stack

- **Tailwind CSS v4** with `@tailwindcss/vite` plugin
- **shadcn/ui** (Base Nova style, base-ui primitives) — components in `src/components/ui/`
- Path alias: `@/*` → `src/*` (configured in both tsconfig and vite)
- React Compiler enabled via `@rolldown/plugin-babel` + `babel-plugin-react-compiler`

### Component structure

`App.tsx` composes `Sidebar` + `ChatArea`. ChatArea contains `MessageBubble` (with citation rendering) + `MessageInput` (with web search toggle). `SettingsDialog` handles API key, base URL, model selection (fetched dynamically), and is triggered from the sidebar.
