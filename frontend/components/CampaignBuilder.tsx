'use client'

import { useState } from 'react'
import { Save, Upload, Music, Image as ImageIcon, FileText, Plus, Trash2, ArrowLeft } from 'lucide-react'
import { useCampaignStore } from '@/store/campaignStore'

interface CampaignSection {
  section_type: string
  content: string
  triggers: string[]
  order: number
}

interface NPCData {
  name: string
  description: string
  location: string
  dialogue: Record<string, string>
  quests: string[]
  image_id?: string
}

export default function CampaignBuilder({ onCampaignCreated }: { onCampaignCreated: (campaign: any) => void }) {
  const addCampaign = useCampaignStore((state) => state.addCampaign)
  const [campaignName, setCampaignName] = useState('')
  const [introduction, setIntroduction] = useState('')
  const [sections, setSections] = useState<CampaignSection[]>([])
  const [npcs, setNpcs] = useState<NPCData[]>([])
  const [currentSection, setCurrentSection] = useState<Partial<CampaignSection>>({
    section_type: 'INTRODUCCIÓN',
    content: '',
    triggers: [],
    order: 0
  })

  const sectionTypes = [
    'INTRODUCCIÓN',
    'NPC',
    'ENCUENTRO',
    'LOOT',
    'DECISIÓN',
    'COMBATE',
    'EXPLORACIÓN',
    'FINAL'
  ]

  const addSection = () => {
    if (currentSection.content && currentSection.section_type) {
      const newSection: CampaignSection = {
        section_type: currentSection.section_type || 'INTRODUCCIÓN',
        content: currentSection.content || '',
        triggers: currentSection.triggers || [],
        order: sections.length
      }
      setSections([...sections, newSection])
      setCurrentSection({
        section_type: 'INTRODUCCIÓN',
        content: '',
        triggers: [],
        order: sections.length + 1
      })
    }
  }

  const addNPC = () => {
    setNpcs([...npcs, {
      name: '',
      description: '',
      location: '',
      dialogue: {},
      quests: []
    }])
  }

  const saveCampaign = () => {
    if (!campaignName || !introduction) {
      alert('Por favor, completa el nombre y la introducción de la campaña')
      return
    }

    const campaign = {
      name: campaignName,
      introduction,
      sections,
      npcs,
      images: [],
      sounds: [],
      created_at: new Date().toISOString()
    }
    
    // Guardar en el store (esto genera el ID)
    addCampaign(campaign)
    
    // Obtener el ID de la campaña recién creada del store
    const storeState = useCampaignStore.getState()
    const createdCampaign = storeState.campaigns[storeState.campaigns.length - 1]
    
    if (createdCampaign) {
      // Enviar al backend con el ID del frontend
      fetch('http://localhost:8000/campaign/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...campaign,
          id: createdCampaign.id  // Incluir el ID generado en el frontend
        })
      }).then(res => res.json()).then(data => {
        console.log('Campaña creada en backend:', data)
        onCampaignCreated(createdCampaign)
      }).catch(err => {
        console.error('Error creating campaign in backend:', err)
        // Aún así, continuar con el flujo del frontend
        onCampaignCreated(createdCampaign)
      })
    }
    
    // Pasar la campaña con ID
    onCampaignCreated(createdCampaign)
  }

  return (
    <div className="max-w-6xl mx-auto p-8 space-y-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-dungeon-gold">
          🎲 Constructor de Campañas
        </h1>
        <button
          onClick={() => onCampaignCreated({})}
          className="bg-dungeon-dark hover:bg-dungeon-dark/80 text-white px-4 py-2 rounded-lg flex items-center space-x-2"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Volver</span>
        </button>
      </div>

      {/* Información básica */}
      <div className="bg-dungeon-darker rounded-lg p-6 border border-dungeon-accent/20">
        <h2 className="text-xl font-bold mb-4 text-dungeon-gold">Información Básica</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-2">Nombre de la Campaña</label>
            <input
              type="text"
              value={campaignName}
              onChange={(e) => setCampaignName(e.target.value)}
              className="w-full bg-dungeon-dark border border-dungeon-accent/30 rounded-lg px-4 py-2"
              placeholder="Ej: La Mazmorra Perdida"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2">Introducción</label>
            <textarea
              value={introduction}
              onChange={(e) => setIntroduction(e.target.value)}
              className="w-full bg-dungeon-dark border border-dungeon-accent/30 rounded-lg px-4 py-2 h-32"
              placeholder="Escribe la introducción de la campaña..."
            />
          </div>
        </div>
      </div>

      {/* Secciones de la historia */}
      <div className="bg-dungeon-darker rounded-lg p-6 border border-dungeon-accent/20">
        <h2 className="text-xl font-bold mb-4 text-dungeon-gold">Secciones de la Historia</h2>
        
        <div className="space-y-4 mb-4">
          <div>
            <label className="block text-sm font-semibold mb-2">Tipo de Sección</label>
            <select
              value={currentSection.section_type}
              onChange={(e) => setCurrentSection({ ...currentSection, section_type: e.target.value })}
              className="w-full bg-dungeon-dark border border-dungeon-accent/30 rounded-lg px-4 py-2"
            >
              {sectionTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2">Contenido</label>
            <textarea
              value={currentSection.content}
              onChange={(e) => setCurrentSection({ ...currentSection, content: e.target.value })}
              className="w-full bg-dungeon-dark border border-dungeon-accent/30 rounded-lg px-4 py-2 h-40"
              placeholder="Escribe el contenido de esta sección..."
            />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2">Palabras Clave (separadas por comas)</label>
            <input
              type="text"
              value={currentSection.triggers?.join(', ')}
              onChange={(e) => setCurrentSection({ 
                ...currentSection, 
                triggers: e.target.value.split(',').map(t => t.trim()).filter(t => t) 
              })}
              className="w-full bg-dungeon-dark border border-dungeon-accent/30 rounded-lg px-4 py-2"
              placeholder="Ej: cueva, goblin, tesoro"
            />
          </div>
          <button
            onClick={addSection}
            className="bg-dungeon-accent hover:bg-dungeon-accent/80 text-white px-4 py-2 rounded-lg flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>Agregar Sección</span>
          </button>
        </div>

        {/* Lista de secciones */}
        <div className="space-y-2">
          {sections.map((section, index) => (
            <div key={index} className="bg-dungeon-dark rounded-lg p-4 flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="bg-dungeon-accent px-2 py-1 rounded text-xs font-semibold">
                    {section.section_type}
                  </span>
                  <span className="text-sm text-gray-400">Orden: {section.order}</span>
                </div>
                <p className="text-sm text-gray-300 line-clamp-2">{section.content}</p>
                {section.triggers.length > 0 && (
                  <p className="text-xs text-gray-500 mt-1">
                    Triggers: {section.triggers.join(', ')}
                  </p>
                )}
              </div>
              <button
                onClick={() => setSections(sections.filter((_, i) => i !== index))}
                className="text-red-400 hover:text-red-300 ml-4"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* NPCs */}
      <div className="bg-dungeon-darker rounded-lg p-6 border border-dungeon-accent/20">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-dungeon-gold">NPCs</h2>
          <button
            onClick={addNPC}
            className="bg-dungeon-accent hover:bg-dungeon-accent/80 text-white px-4 py-2 rounded-lg flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>Agregar NPC</span>
          </button>
        </div>
        <div className="space-y-4">
          {npcs.map((npc, index) => (
            <div key={index} className="bg-dungeon-dark rounded-lg p-4">
              <input
                type="text"
                value={npc.name}
                onChange={(e) => {
                  const newNpcs = [...npcs]
                  newNpcs[index].name = e.target.value
                  setNpcs(newNpcs)
                }}
                className="w-full bg-dungeon-darker border border-dungeon-accent/30 rounded-lg px-4 py-2 mb-2"
                placeholder="Nombre del NPC"
              />
              <textarea
                value={npc.description}
                onChange={(e) => {
                  const newNpcs = [...npcs]
                  newNpcs[index].description = e.target.value
                  setNpcs(newNpcs)
                }}
                className="w-full bg-dungeon-darker border border-dungeon-accent/30 rounded-lg px-4 py-2 mb-2 h-20"
                placeholder="Descripción del NPC"
              />
              <input
                type="text"
                value={npc.location}
                onChange={(e) => {
                  const newNpcs = [...npcs]
                  newNpcs[index].location = e.target.value
                  setNpcs(newNpcs)
                }}
                className="w-full bg-dungeon-darker border border-dungeon-accent/30 rounded-lg px-4 py-2"
                placeholder="Ubicación del NPC"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Botón de guardar */}
      <div className="flex justify-end">
        <button
          onClick={saveCampaign}
          disabled={!campaignName || !introduction}
          className="bg-dungeon-gold hover:bg-dungeon-gold/80 disabled:bg-gray-600 disabled:cursor-not-allowed text-dungeon-darker font-bold px-6 py-3 rounded-lg flex items-center space-x-2"
        >
          <Save className="w-5 h-5" />
          <span>Guardar Campaña</span>
        </button>
      </div>
    </div>
  )
}

