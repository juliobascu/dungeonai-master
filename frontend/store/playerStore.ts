import { create } from 'zustand'

export interface PlayerCharacter {
  name: string
  race: string
  characterClass: string
  maxHp: number
  currentHp: number
  ac: number
  attackBonus: number
  baseDamage: string
  inventory: string[]
  money?: number
  abilities: string[]
  spells?: string[]
  equipment?: {
    weapon?: string
    armor?: string
    shield?: string
  }
}

interface PlayerStore {
  player: PlayerCharacter | null
  isCharacterCreated: boolean
  setPlayer: (player: PlayerCharacter) => void
  updateHp: (hp: number) => void
  addItem: (item: string) => void
  removeItem: (item: string) => void
  reset: () => void
}

const defaultPlayer: PlayerCharacter = {
  name: '',
  race: '',
  characterClass: '',
  maxHp: 0,
  currentHp: 0,
  ac: 0,
  attackBonus: 0,
  baseDamage: '',
  inventory: [],
}

export const usePlayerStore = create<PlayerStore>((set) => ({
  player: null,
  isCharacterCreated: false,
  setPlayer: (player) => set({ player, isCharacterCreated: true }),
  updateHp: (hp) =>
    set((state) => {
      if (!state.player) return state
      const newHp = Math.max(0, Math.min(hp, state.player.maxHp))
      return {
        player: { ...state.player, currentHp: newHp },
      }
    }),
  addItem: (item) =>
    set((state) => {
      if (!state.player) return state
      if (state.player.inventory.includes(item)) return state
      return {
        player: {
          ...state.player,
          inventory: [...state.player.inventory, item],
        },
      }
    }),
  removeItem: (item) =>
    set((state) => {
      if (!state.player) return state
      return {
        player: {
          ...state.player,
          inventory: state.player.inventory.filter((i) => i !== item),
        },
      }
    }),
  reset: () => set({ player: null, isCharacterCreated: false }),
}))

