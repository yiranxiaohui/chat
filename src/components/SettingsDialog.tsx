import { useState, useEffect, useCallback } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  getApiKey, setApiKey,
  getBaseUrl, setBaseUrl,
  getModel, setModel as saveModel,
  fetchModels, type ModelInfo,
} from '@/lib/storage'

interface SettingsDialogProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  trigger?: React.ReactNode
}

export function SettingsDialog({ open, onOpenChange, trigger }: SettingsDialogProps) {
  const [key, setKey] = useState(() => getApiKey())
  const [url, setUrl] = useState(() => getBaseUrl())
  const [model, setModelState] = useState(() => getModel())
  const [models, setModels] = useState<ModelInfo[]>([])
  const [loadingModels, setLoadingModels] = useState(false)
  const [modelError, setModelError] = useState('')
  const [showKey, setShowKey] = useState(false)

  const loadModels = useCallback(async () => {
    const currentKey = key.trim()
    const currentUrl = url.trim()
    if (!currentKey) return

    setLoadingModels(true)
    setModelError('')
    try {
      // Temporarily save so fetchModels reads the latest values
      setApiKey(currentKey)
      if (currentUrl) setBaseUrl(currentUrl)
      const list = await fetchModels()
      setModels(list)
      // Auto-select first model if none selected
      if (list.length > 0 && !list.some((m) => m.id === model)) {
        setModelState(list[0].id)
      }
    } catch (err) {
      setModelError(err instanceof Error ? err.message : '加载失败')
    } finally {
      setLoadingModels(false)
    }
  }, [key, url, model])

  // Load models when dialog opens and key exists
  useEffect(() => {
    if (open && key.trim()) {
      loadModels()
    }
  }, [open])

  const handleSave = () => {
    setApiKey(key.trim())
    setBaseUrl(url.trim())
    saveModel(model)
    onOpenChange?.(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger && <DialogTrigger render={trigger as React.JSX.Element} />}
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>设置</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          <div className="space-y-2">
            <label className="text-sm font-medium">API Base URL</label>
            <Input
              type="url"
              placeholder="https://api.yunnet.top"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">API Key</label>
            <div className="relative">
              <Input
                type={showKey ? 'text' : 'password'}
                placeholder="sk-ant-..."
                value={key}
                onChange={(e) => setKey(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') loadModels()
                }}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowKey((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showKey ? (
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
            <p className="text-xs text-muted-foreground">
              输入 Key 后按回车或点击下方按钮加载模型列表
            </p>
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">模型</label>
              <Button
                variant="ghost"
                size="sm"
                onClick={loadModels}
                disabled={loadingModels || !key.trim()}
              >
                {loadingModels ? '加载中...' : '刷新列表'}
              </Button>
            </div>
            {models.length > 0 ? (
              <select
                value={model}
                onChange={(e) => setModelState(e.target.value)}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                {models.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name ?? m.id}
                  </option>
                ))}
              </select>
            ) : (
              <Input
                placeholder="输入模型 ID（如 claude-sonnet-4-20250514）"
                value={model}
                onChange={(e) => setModelState(e.target.value)}
              />
            )}
            {modelError && (
              <p className="text-xs text-destructive">{modelError}</p>
            )}
          </div>
          <Button onClick={handleSave} className="w-full">
            保存
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
