import { create } from 'zustand'

interface Campaign {
  id: string
  name: string
  introduction: string
  sections: any[]
  npcs: any[]
  images: any[]
  sounds: any[]
  created_at: string
}

interface CampaignStore {
  campaigns: Campaign[]
  currentCampaign: Campaign | null
  setCurrentCampaign: (campaign: Campaign) => void
  addCampaign: (campaign: Omit<Campaign, 'id' | 'created_at'>) => void
  updateCampaign: (id: string, updates: Partial<Campaign>) => void
  deleteCampaign: (id: string) => void
  loadCampaigns: () => void
  clearCampaignImages: (id: string) => void
}

export const useCampaignStore = create<CampaignStore>((set, get) => {
  // Cargar desde localStorage al inicializar
  // Usar [] como valor inicial para evitar problemas de hidratación
  const loadFromStorage = () => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('campaigns')
      if (stored) {
        try {
          return JSON.parse(stored)
        } catch (e) {
          console.error('Error loading campaigns:', e)
        }
      }
    }
    return []
  }

  // Inicializar con array vacío para evitar problemas de hidratación
  const initialState = typeof window !== 'undefined' ? loadFromStorage() : []

  return {
    campaigns: initialState,
    currentCampaign: null,
    
    setCurrentCampaign: (campaign) => {
      set({ currentCampaign: campaign })
      if (typeof window !== 'undefined') {
        localStorage.setItem('currentCampaign', JSON.stringify(campaign))
      }
    },
    
    addCampaign: (campaign) => {
      const newCampaign: Campaign = {
        ...campaign,
        id: Date.now().toString(),
        created_at: new Date().toISOString()
      }
      set((state) => {
        const updated = [...state.campaigns, newCampaign]
        if (typeof window !== 'undefined') {
          try {
            const serialized = JSON.stringify(updated)
            localStorage.setItem('campaigns', serialized)
          } catch (error: any) {
            if (error.name === 'QuotaExceededError') {
              console.error('❌ Error: localStorage lleno al agregar campaña.')
              alert('❌ No se pudo guardar: el almacenamiento local está lleno. Por favor, elimina algunas imágenes grandes o campañas antiguas.')
              throw error
            }
            throw error
          }
        }
        return {
          campaigns: updated,
          currentCampaign: newCampaign
        }
      })
    },
    
    updateCampaign: (id, updates) => {
      set((state) => {
        const updated = state.campaigns.map(c => 
          c.id === id ? { ...c, ...updates } : c
        )
        if (typeof window !== 'undefined') {
          try {
            const serialized = JSON.stringify(updated)
            // Verificar tamaño antes de guardar
            const sizeInMB = new Blob([serialized]).size / 1024 / 1024
            if (sizeInMB > 4) {
              console.warn(`⚠️ Advertencia: Los datos de campaña ocupan ${sizeInMB.toFixed(2)}MB. Considera eliminar imágenes grandes.`)
            }
            localStorage.setItem('campaigns', serialized)
          } catch (error: any) {
            if (error.name === 'QuotaExceededError') {
              console.error('❌ Error: localStorage lleno. Por favor, elimina algunas imágenes o campañas.')
              alert('❌ No se pudo guardar: el almacenamiento local está lleno. Por favor, elimina algunas imágenes grandes o campañas antiguas.')
              throw error
            }
            throw error
          }
        }
        return {
          campaigns: updated,
          currentCampaign: state.currentCampaign?.id === id
            ? { ...state.currentCampaign, ...updates }
            : state.currentCampaign
        }
      })
    },
    
    deleteCampaign: (id) => {
      set((state) => {
        const updated = state.campaigns.filter(c => c.id !== id)
        if (typeof window !== 'undefined') {
          localStorage.setItem('campaigns', JSON.stringify(updated))
        }
        return {
          campaigns: updated,
          currentCampaign: state.currentCampaign?.id === id ? null : state.currentCampaign
        }
      })
    },
    
    loadCampaigns: () => {
      const campaigns = loadFromStorage()
      set({ campaigns })
    },
    
    // Función para limpiar imágenes grandes de una campaña (mantener solo metadatos)
    clearCampaignImages: (id: string) => {
      set((state) => {
        const updated = state.campaigns.map(c => 
          c.id === id ? { ...c, images: [] } : c
        )
        if (typeof window !== 'undefined') {
          try {
            localStorage.setItem('campaigns', JSON.stringify(updated))
          } catch (error: any) {
            console.error('Error al limpiar imágenes:', error)
          }
        }
        return { campaigns: updated }
      })
    }
  }
})
