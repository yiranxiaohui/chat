import { useRef, useEffect } from 'react'
import { ScrollArea } from '@/components/ui/scroll-area'
import { MessageBubble } from '@/components/MessageBubble'
import { MessageInput } from '@/components/MessageInput'
import type { Conversation } from '@/types'

interface ChatAreaProps {
  conversation: Conversation | null
  isStreaming: boolean
  onSend: (content: string) => void
  onStop: () => void
  webSearchEnabled: boolean
  onToggleWebSearch: () => void
}

export function ChatArea({ conversation, isStreaming, onSend, onStop, webSearchEnabled, onToggleWebSearch }: ChatAreaProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [conversation?.messages])

  return (
    <div className="flex h-full flex-col">
      <ScrollArea className="flex-1 overflow-hidden">
        {conversation && conversation.messages.length > 0 ? (
          <div className="mx-auto max-w-3xl space-y-4 py-6">
            {conversation.messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            <div ref={bottomRef} />
          </div>
        ) : (
          <div className="flex h-full min-h-[60vh] items-center justify-center">
            <div className="text-center text-muted-foreground">
              <h2 className="mb-2 text-2xl font-semibold text-foreground">Chat</h2>
              <p>发送一条消息开始对话</p>
            </div>
          </div>
        )}
      </ScrollArea>
      <MessageInput onSend={onSend} isStreaming={isStreaming} onStop={onStop} webSearchEnabled={webSearchEnabled} onToggleWebSearch={onToggleWebSearch} />
    </div>
  )
}
