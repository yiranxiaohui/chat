import type { Conversation } from '@/types'

const API_KEY_KEY = 'chat-api-key'
const BASE_URL_KEY = 'chat-base-url'
const MODEL_KEY = 'chat-model'
const CONVERSATIONS_KEY = 'chat-conversations'
const WEB_SEARCH_KEY = 'chat-web-search'

export function getApiKey(): string {
  return localStorage.getItem(API_KEY_KEY) ?? ''
}

export function setApiKey(key: string) {
  localStorage.setItem(API_KEY_KEY, key)
}

export function getBaseUrl(): string {
  return localStorage.getItem(BASE_URL_KEY) ?? 'https://api.yunnet.top'
}

// Returns the URL to use for fetch/SDK calls, using the Vite proxy in dev
export function getProxyUrl(): string {
  if (import.meta.env.DEV) return 'http://localhost:5173/api'
  return getBaseUrl()
}

export function setBaseUrl(url: string) {
  localStorage.setItem(BASE_URL_KEY, url)
}

export function getModel(): string {
  return localStorage.getItem(MODEL_KEY) ?? ''
}

export function setModel(model: string) {
  localStorage.setItem(MODEL_KEY, model)
}

export interface ModelInfo {
  id: string
  name?: string
}

export async function fetchModels(): Promise<ModelInfo[]> {
  const baseUrl = getProxyUrl()
  const apiKey = getApiKey()
  if (!apiKey) return []

  const res = await fetch(`${baseUrl}/v1/models`, {
    headers: {
      'x-api-key': apiKey,
    },
  })
  if (!res.ok) throw new Error(`获取模型列表失败: ${res.status}`)

  const contentType = res.headers.get('content-type') ?? ''
  if (!contentType.includes('application/json')) {
    throw new Error('接口返回非 JSON 格式，请检查 Base URL 是否正确')
  }

  const data = await res.json()
  const models: ModelInfo[] = (data.data ?? data.models ?? []).map(
    (m: { id: string; name?: string }) => ({
      id: m.id,
      name: m.name ?? m.id,
    })
  )
  return models
}

export function getConversations(): Conversation[] {
  const data = localStorage.getItem(CONVERSATIONS_KEY)
  if (!data) return []
  return JSON.parse(data) as Conversation[]
}

export function saveConversations(conversations: Conversation[]) {
  localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(conversations))
}

export function getWebSearchEnabled(): boolean {
  return localStorage.getItem(WEB_SEARCH_KEY) === 'true'
}

export function setWebSearchEnabled(enabled: boolean) {
  localStorage.setItem(WEB_SEARCH_KEY, String(enabled))
}
