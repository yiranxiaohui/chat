import { useState, useEffect } from 'react'
import { Sidebar } from '@/components/Sidebar'
import { ChatArea } from '@/components/ChatArea'
import { SettingsDialog } from '@/components/SettingsDialog'
import { Button } from '@/components/ui/button'
import { useChat } from '@/hooks/useChat'
import { getApiKey, getWebSearchEnabled, setWebSearchEnabled } from '@/lib/storage'

function App() {
  const {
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
  } = useChat()

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [webSearchEnabled, setWebSearch] = useState(() => getWebSearchEnabled())

  const toggleWebSearch = () => {
    setWebSearch((v) => {
      setWebSearchEnabled(!v)
      return !v
    })
  }

  // Show settings dialog if no API key is set
  useEffect(() => {
    if (!getApiKey()) {
      setSettingsOpen(true)
    }
  }, [])

  return (
    <div className="flex h-svh bg-background">
      <Sidebar
        conversations={conversations}
        currentId={currentId}
        onSelect={selectConversation}
        onNew={newConversation}
        onDelete={deleteConversation}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((v) => !v)}
      />

      <main className="relative flex flex-1 flex-col overflow-hidden">
        {/* Top bar */}
        <div className="flex h-12 items-center border-b px-3">
          {sidebarCollapsed && (
            <Button variant="ghost" size="icon" onClick={() => setSidebarCollapsed(false)}>
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4">
                <rect width="18" height="18" x="3" y="3" rx="2" />
                <path d="M9 3v18" />
              </svg>
            </Button>
          )}
          <span className="flex-1 truncate px-2 text-sm font-medium">
            {current?.title || 'Chat'}
          </span>
          {current && current.messages.length > 0 && (
            <Button variant="ghost" size="icon" onClick={clearMessages} title="清空对话">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4">
                <path d="M3 6h18" />
                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
              </svg>
            </Button>
          )}
        </div>

        <ChatArea
          conversation={current}
          isStreaming={isStreaming}
          onSend={sendMessage}
          onStop={stopStreaming}
          webSearchEnabled={webSearchEnabled}
          onToggleWebSearch={toggleWebSearch}
        />
      </main>

      {/* Initial settings dialog (no trigger, controlled) */}
      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </div>
  )
}

export default App
