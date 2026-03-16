import { useState, useCallback, useRef, useEffect } from 'react'
import Anthropic from '@anthropic-ai/sdk'
import type { Message, Conversation, SearchCitation } from '@/types'
import { getApiKey, getProxyUrl, getModel, getWebSearchEnabled, getConversations, saveConversations } from '@/lib/storage'

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2)
}

function createConversation(): Conversation {
  const now = Date.now()
  return {
    id: generateId(),
    title: '新对话',
    messages: [],
    createdAt: now,
    updatedAt: now,
  }
}

export function useChat() {
  const [conversations, setConversations] = useState<Conversation[]>(() => getConversations())
  const [currentId, setCurrentId] = useState<string | null>(() => {
    const saved = getConversations()
    return saved.length > 0 ? saved[0].id : null
  })
  const [isStreaming, setIsStreaming] = useState(false)
  const abortRef = useRef<AbortController | null>(null)

  const current = conversations.find((c) => c.id === currentId) ?? null

  // Persist conversations whenever they change
  useEffect(() => {
    saveConversations(conversations)
  }, [conversations])

  const updateConversation = useCallback((id: string, updater: (c: Conversation) => Conversation) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? updater(c) : c))
    )
  }, [])

  const newConversation = useCallback(() => {
    const conv = createConversation()
    setConversations((prev) => [conv, ...prev])
    setCurrentId(conv.id)
    return conv.id
  }, [])

  const selectConversation = useCallback((id: string) => {
    setCurrentId(id)
  }, [])

  const deleteConversation = useCallback((id: string) => {
    setConversations((prev) => {
      const next = prev.filter((c) => c.id !== id)
      if (id === currentId) {
        setCurrentId(next.length > 0 ? next[0].id : null)
      }
      return next
    })
  }, [currentId])

  const stopStreaming = useCallback(() => {
    abortRef.current?.abort()
    abortRef.current = null
    setIsStreaming(false)
  }, [])

  const clearMessages = useCallback(() => {
    if (!currentId) return
    setConversations((prev) =>
      prev.map((c) =>
        c.id === currentId ? { ...c, messages: [], updatedAt: Date.now() } : c
      )
    )
  }, [currentId])

  const sendMessage = useCallback(async (content: string) => {
    const apiKey = getApiKey()
    if (!apiKey) return

    let targetId = currentId
    if (!targetId) {
      const conv = createConversation()
      setConversations((prev) => [conv, ...prev])
      setCurrentId(conv.id)
      targetId = conv.id
    }

    const userMessage: Message = {
      id: generateId(),
      role: 'user',
      content,
      timestamp: Date.now(),
    }

    const assistantMessage: Message = {
      id: generateId(),
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
    }

    // Add user message and empty assistant message
    const convId = targetId
    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== convId) return c
        const title = c.messages.length === 0 ? content.slice(0, 30) : c.title
        return {
          ...c,
          title,
          messages: [...c.messages, userMessage, assistantMessage],
          updatedAt: Date.now(),
        }
      })
    )

    setIsStreaming(true)
    const controller = new AbortController()
    abortRef.current = controller

    try {
      const baseURL = getProxyUrl()
      const client = new Anthropic({
        apiKey,
        baseURL,
        dangerouslyAllowBrowser: true,
      })

      // Build messages for API (exclude the empty assistant message)
      const getApiMessages = () => {
        const conv = conversations.find((c) => c.id === convId)
        const msgs = conv ? [...conv.messages, userMessage] : [userMessage]
        return msgs.map((m) => ({
          role: m.role as 'user' | 'assistant',
          content: m.content,
        }))
      }

      const requestParams: Record<string, unknown> = {
        model: getModel(),
        max_tokens: 4096,
        messages: getApiMessages(),
      }

      if (getWebSearchEnabled()) {
        requestParams.tools = [
          { type: 'web_search_20250305', name: 'web_search', max_uses: 5 },
        ]
      }

      const stream = await client.messages.stream(
        requestParams as Parameters<typeof client.messages.stream>[0],
        { signal: controller.signal },
      )

      const citations: SearchCitation[] = []

      for await (const event of stream) {
        if (event.type === 'content_block_start') {
          // When a server_tool_use block starts (search beginning)
          if ('content_block' in event && (event.content_block as { type: string }).type === 'server_tool_use') {
            setConversations((prev) =>
              prev.map((c) => {
                if (c.id !== convId) return c
                const messages = [...c.messages]
                const last = messages[messages.length - 1]
                if (last.id === assistantMessage.id) {
                  messages[messages.length - 1] = { ...last, isSearching: true }
                }
                return { ...c, messages }
              })
            )
          }
          // When web_search_tool_result block arrives, extract citations
          if ('content_block' in event) {
            const block = event.content_block as { type: string; content?: Array<{ type: string; title?: string; url?: string }> }
            if (block.type === 'web_search_tool_result' && block.content) {
              for (const item of block.content) {
                if (item.type === 'web_search_result' && item.url && item.title) {
                  citations.push({ title: item.title, url: item.url })
                }
              }
            }
          }
        }

        if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
          const text = event.delta.text
          setConversations((prev) =>
            prev.map((c) => {
              if (c.id !== convId) return c
              const messages = [...c.messages]
              const last = messages[messages.length - 1]
              if (last.id === assistantMessage.id) {
                messages[messages.length - 1] = {
                  ...last,
                  content: last.content + text,
                }
              }
              return { ...c, messages, updatedAt: Date.now() }
            })
          )
        }
      }

      // After streaming ends, save citations and clear searching state
      if (citations.length > 0) {
        setConversations((prev) =>
          prev.map((c) => {
            if (c.id !== convId) return c
            const messages = [...c.messages]
            const last = messages[messages.length - 1]
            if (last.id === assistantMessage.id) {
              messages[messages.length - 1] = {
                ...last,
                isSearching: false,
                citations,
              }
            }
            return { ...c, messages }
          })
        )
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') {
        // User stopped generation
      } else {
        const errorText = err instanceof Error ? err.message : '发送失败'
        setConversations((prev) =>
          prev.map((c) => {
            if (c.id !== convId) return c
            const messages = [...c.messages]
            const last = messages[messages.length - 1]
            if (last.id === assistantMessage.id) {
              messages[messages.length - 1] = {
                ...last,
                content: last.content || `[错误] ${errorText}`,
              }
            }
            return { ...c, messages }
          })
        )
      }
    } finally {
      setIsStreaming(false)
      abortRef.current = null
    }
  }, [currentId, conversations, updateConversation])

  return {
    conversations,
    current,
    currentId,
    isStreaming,
    newConversation,
    selectConversation,
    deleteConversation,
    sendMessage,
    stopStreaming,
    clearMessages,
  }
}
