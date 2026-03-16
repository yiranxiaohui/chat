export interface SearchCitation {
  title: string
  url: string
}

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  citations?: SearchCitation[]
  isSearching?: boolean
  timestamp: number
}

export interface Conversation {
  id: string
  title: string
  messages: Message[]
  createdAt: number
  updatedAt: number
}
