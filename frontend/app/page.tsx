'use client'

import { useState, useEffect } from 'react'
import CharacterCreation from '@/components/CharacterCreation'
import CampaignBuilder from '@/components/CampaignBuilder'
import StrictNarrativeGame from '@/components/StrictNarrativeGame'
import { usePlayerStore } from '@/store/playerStore'
import { useCampaignStore } from '@/store/campaignStore'

type View = 'menu' | 'builder' | 'character' | 'game'

export default function Home() {
  const [view, setView] = useState<View>('menu')
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(null)
  const [isMounted, setIsMounted] = useState(false)
  const { player, isCharacterCreated } = usePlayerStore()
  const { campaigns, loadCampaigns, setCurrentCampaign } = useCampaignStore()

  useEffect(() => {
    setIsMounted(true)
    loadCampaigns()
  }, [])

  const handleCampaignCreated = (campaign: any) => {
    // La campaña ya se guardó en el store, obtener el ID de la última campaña
    const { campaigns } = useCampaignStore.getState()
    if (campaigns.length > 0) {
      const lastCampaign = campaigns[campaigns.length - 1]
      setSelectedCampaignId(lastCampaign.id)
    }
    setView('character')
  }

  const handleStartGame = (campaignId: string) => {
    setSelectedCampaignId(campaignId)
    if (!isCharacterCreated) {
      setView('character')
    } else {
      setView('game')
    }
  }

  const handleCharacterCreated = () => {
    console.log('handleCharacterCreated llamado, selectedCampaignId:', selectedCampaignId)
    
    // Si hay una campaña seleccionada, ir al juego
    // Si no, obtener la última campaña creada
    let campaignId = selectedCampaignId
    if (!campaignId) {
      const { campaigns } = useCampaignStore.getState()
      console.log('No hay campaignId seleccionado, buscando en store. Campañas:', campaigns)
      if (campaigns.length > 0) {
        campaignId = campaigns[campaigns.length - 1].id
        setSelectedCampaignId(campaignId)
        console.log('CampaignId encontrado:', campaignId)
      }
    }
    
    if (campaignId) {
      console.log('Cambiando a vista de juego con campaignId:', campaignId)
      setView('game')
    } else {
      console.log('No hay campaignId, volviendo al menú')
      // Si no hay campaña, volver al menú
      setView('menu')
    }
  }

  if (view === 'builder') {
    return (
      <main className="min-h-screen">
        <CampaignBuilder onCampaignCreated={handleCampaignCreated} />
      </main>
    )
  }

  if (view === 'character') {
    return (
      <main className="min-h-screen p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold text-center mb-8 text-dungeon-gold">
            🎲 DungeonAI Master
          </h1>
          <CharacterCreation onCharacterCreated={handleCharacterCreated} />
        </div>
      </main>
    )
  }

  if (view === 'game' && selectedCampaignId) {
    return (
      <main className="min-h-screen">
        <StrictNarrativeGame campaignId={selectedCampaignId} />
      </main>
    )
  }

  // Vista de menú principal
  return (
    <main className="min-h-screen p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-8 text-dungeon-gold">
          🎲 DungeonAI Master
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <button
            onClick={() => setView('builder')}
            className="bg-dungeon-accent hover:bg-dungeon-accent/80 text-white font-bold py-6 px-8 rounded-lg text-xl"
          >
            ➕ Crear Nueva Campaña
          </button>
        </div>

        {isMounted && campaigns.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold mb-4 text-dungeon-gold">Campañas Guardadas</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {campaigns.map((campaign) => (
                <div
                  key={campaign.id}
                  className="bg-dungeon-darker rounded-lg p-6 border border-dungeon-accent/20 hover:border-dungeon-accent/50 transition-colors"
                >
                  <h3 className="text-xl font-bold mb-2 text-dungeon-gold">{campaign.name}</h3>
                  <p className="text-sm text-gray-400 mb-4 line-clamp-2">{campaign.introduction}</p>
                  <button
                    onClick={() => handleStartGame(campaign.id)}
                    className="w-full bg-dungeon-accent hover:bg-dungeon-accent/80 text-white font-bold py-2 px-4 rounded-lg"
                  >
                    {isCharacterCreated ? 'Continuar' : 'Comenzar'} Aventura
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
