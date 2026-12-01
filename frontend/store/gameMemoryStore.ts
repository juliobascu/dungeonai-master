import { create } from 'zustand'

interface GameMemory {
  player_name?: string
  important_events: Array<{
    type: string
    description: string
    timestamp: string
    location?: string
  }>
  npc_conversations: Record<string, string[]>
  completed_quests: string[]
  current_location?: string
  story_progress: number
  last_important_thing?: string
  player_money?: number
  player_abilities: string[]
  player_items: string[]
}

interface GameMemoryStore {
  memory: GameMemory
  addEvent: (event: GameMemory['important_events'][0]) => void
  addConversation: (npcName: string, conversation: string) => void
  completeQuest: (questName: string) => void
  updateLocation: (location: string) => void
  updateStoryProgress: (progress: number) => void
  setPlayerInfo: (name: string, money: number, abilities: string[], items: string[]) => void
  reset: () => void
}

const defaultMemory: GameMemory = {
  important_events: [],
  npc_conversations: {},
  completed_quests: [],
  story_progress: 0,
  player_abilities: [],
  player_items: []
}

const loadFromStorage = (): GameMemory => {
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('gameMemory')
    if (stored) {
      try {
        return JSON.parse(stored)
      } catch (e) {
        console.error('Error loading game memory:', e)
      }
    }
  }
  return defaultMemory
}

export const useGameMemoryStore = create<GameMemoryStore>((set, get) => ({
  // Inicializar con defaultMemory para evitar problemas de hidratación
  memory: typeof window !== 'undefined' ? loadFromStorage() : defaultMemory,
  
  addEvent: (event) => {
    set((state) => {
      const updated = {
        ...state.memory,
        important_events: [...state.memory.important_events, {
          ...event,
          timestamp: new Date().toISOString()
        }].slice(-50)
      }
      if (typeof window !== 'undefined') {
        localStorage.setItem('gameMemory', JSON.stringify(updated))
      }
      return { memory: updated }
    })
  },
  
  addConversation: (npcName, conversation) => {
    set((state) => {
      const updated = {
        ...state.memory,
        npc_conversations: {
          ...state.memory.npc_conversations,
          [npcName]: [
            ...(state.memory.npc_conversations[npcName] || []),
            conversation
          ].slice(-10)
        }
      }
      if (typeof window !== 'undefined') {
        localStorage.setItem('gameMemory', JSON.stringify(updated))
      }
      return { memory: updated }
    })
  },
  
  completeQuest: (questName) => {
    set((state) => {
      const updated = {
        ...state.memory,
        completed_quests: [...state.memory.completed_quests, questName]
      }
      if (typeof window !== 'undefined') {
        localStorage.setItem('gameMemory', JSON.stringify(updated))
      }
      return { memory: updated }
    })
  },
  
  updateLocation: (location) => {
    set((state) => {
      const updated = {
        ...state.memory,
        current_location: location
      }
      if (typeof window !== 'undefined') {
        localStorage.setItem('gameMemory', JSON.stringify(updated))
      }
      return { memory: updated }
    })
  },
  
  updateStoryProgress: (progress) => {
    set((state) => {
      const updated = {
        ...state.memory,
        story_progress: progress
      }
      if (typeof window !== 'undefined') {
        localStorage.setItem('gameMemory', JSON.stringify(updated))
      }
      return { memory: updated }
    })
  },
  
  setPlayerInfo: (name, money, abilities, items) => {
    set((state) => {
      const updated = {
        ...state.memory,
        player_name: name,
        player_money: money,
        player_abilities: abilities,
        player_items: items
      }
      if (typeof window !== 'undefined') {
        localStorage.setItem('gameMemory', JSON.stringify(updated))
      }
      return { memory: updated }
    })
  },
  
  reset: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('gameMemory')
    }
    set({ memory: defaultMemory })
  }
}))
