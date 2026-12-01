'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, Dice1, Loader2, Settings, Volume2, VolumeX, X } from 'lucide-react'
import CharacterSheet from './CharacterSheet'
import DMManager from './DMManager'
import { usePlayerStore } from '@/store/playerStore'
import { useGameMemoryStore } from '@/store/gameMemoryStore'
import { useCampaignStore } from '@/store/campaignStore'

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  timestamp?: string
}

interface StrictNarrativeGameProps {
  campaignId: string
}

export default function StrictNarrativeGame({ campaignId }: StrictNarrativeGameProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [showDMManager, setShowDMManager] = useState(false)
  const [selectedDice, setSelectedDice] = useState('d20')
  const [isMuted, setIsMuted] = useState(false)
  const [currentSound, setCurrentSound] = useState<HTMLAudioElement | null>(null)
  const [currentImage, setCurrentImage] = useState<string | null>(null)
  const [showImageModal, setShowImageModal] = useState(false)
  const [processedMessageIds, setProcessedMessageIds] = useState<Set<string>>(new Set())
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const { player } = usePlayerStore()
  const { memory, addEvent, addConversation, updateLocation, updateStoryProgress, setPlayerInfo } = useGameMemoryStore()
  const { campaigns } = useCampaignStore()

  const campaign = campaigns.find(c => c.id === campaignId)

  const diceTypes = [
    { value: 'd4', label: 'd4', max: 4 },
    { value: 'd6', label: 'd6', max: 6 },
    { value: 'd8', label: 'd8', max: 8 },
    { value: 'd10', label: 'd10', max: 10 },
    { value: 'd12', label: 'd12', max: 12 },
    { value: 'd20', label: 'd20', max: 20 },
    { value: 'd100', label: 'd100', max: 100 },
  ]

  useEffect(() => {
    if (campaign && messages.length === 0) {
      // Iniciar con la introducción
      const introMessage: ChatMessage = {
        role: 'assistant',
        content: campaign.introduction,
        timestamp: new Date().toISOString()
      }
      setMessages([introMessage])
      
      // Guardar evento importante
      addEvent({
        type: 'story_start',
        description: `Inicio de la campaña: ${campaign.name}`,
        location: 'Inicio'
      })
      
      // Actualizar info del jugador en memoria
      if (player) {
        setPlayerInfo(
          player.name,
          player.money || 0,
          player.abilities || [],
          player.inventory
        )
      }
    }
  }, [campaign])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // También buscar triggers en el contenido del mensaje (fallback) - solo una vez por mensaje
  useEffect(() => {
    if (!campaign || messages.length === 0) return
    
    const lastMessage = messages[messages.length - 1]
    if (!lastMessage || lastMessage.role !== 'assistant' || !lastMessage.content) return
    
    // Crear un ID único para este mensaje basado en timestamp y contenido
    const messageId = `${lastMessage.timestamp || Date.now()}-${lastMessage.content.substring(0, 50)}`
    
    // Si ya procesamos este mensaje, no hacer nada
    if (processedMessageIds.has(messageId)) return
    
    // Marcar este mensaje como procesado
    setProcessedMessageIds(prev => new Set([...prev, messageId]))
    
    // Procesar sonidos (solo si no está silenciado)
    if (campaign.sounds && !isMuted) {
      campaign.sounds.forEach((sound: any) => {
        if (sound.triggers && sound.triggers.length > 0 && sound.triggers.some((trigger: string) => 
          lastMessage.content.toLowerCase().includes(trigger.toLowerCase())
        )) {
          // Detener sonido anterior si existe
          if (currentSound) {
            currentSound.pause()
            currentSound.currentTime = 0
          }
          
          // Reproducir nuevo sonido
          const audio = new Audio(`data:${sound.mime_type};base64,${sound.data}`)
          audio.volume = sound.volume || 0.5
          audio.loop = sound.loop || false
          audio.play().catch(err => console.error('Error reproduciendo sonido:', err))
          setCurrentSound(audio)
          console.log('🔊 Sonido activado por trigger en mensaje:', sound.name)
        }
      })
    }

    // Procesar imágenes (solo si no hay una imagen mostrándose)
    if (campaign.images && !showImageModal) {
      campaign.images.forEach((img: any) => {
        if (img.triggers && img.triggers.length > 0 && img.triggers.some((trigger: string) => 
          lastMessage.content.toLowerCase().includes(trigger.toLowerCase())
        )) {
          const imageData = `data:${img.mime_type || 'image/png'};base64,${img.data}`
          setCurrentImage(imageData)
          setShowImageModal(true)
          console.log('🖼️ Imagen activada por trigger en mensaje:', img.name)
        }
      })
    }
  }, [messages, campaign, isMuted]) // Removidas dependencias que causan loop

  const rollDice = async (diceType: string = selectedDice) => {
    const diceConfig = diceTypes.find(d => d.value === diceType) || diceTypes.find(d => d.value === 'd20')!
    const roll = Math.floor(Math.random() * diceConfig.max) + 1
    const message = `Tiré un ${diceType} y obtuve: ${roll}`
    
    await sendMessage(message, roll, diceType)
  }

  const sendMessage = async (messageText: string, diceRoll?: number, diceType?: string) => {
    if (!messageText.trim() || loading || !player || !campaign) return

    const userMessage: ChatMessage = {
      role: 'user',
      content: messageText,
      timestamp: new Date().toISOString(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const response = await fetch('http://localhost:8000/chat/strict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: messageText,
          player_state: {
            name: player.name,
            race: player.race,
            character_class: player.characterClass,
            max_hp: player.maxHp,
            current_hp: player.currentHp,
            ac: player.ac,
            attack_bonus: player.attackBonus,
            base_damage: player.baseDamage,
            inventory: player.inventory,
            money: player.money || 0,
            abilities: player.abilities || [],
            equipment: player.equipment || {}
          },
          chat_history: messages.map((m) => ({
            role: m.role,
            content: m.content,
            timestamp: m.timestamp,
          })),
          campaign_id: campaignId,
          campaign_data: campaign, // Enviar los datos completos de la campaña por si no está en el backend
          last_dice_roll: diceRoll,
          last_dice_type: diceType,
          game_memory: memory
        }),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: 'Error desconocido' }))
        throw new Error(errorData.detail || `Error ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      
      if (!data.response) {
        throw new Error('El servidor no devolvió una respuesta válida')
      }

      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: data.response,
        timestamp: new Date().toISOString(),
      }

      setMessages((prev) => [...prev, assistantMessage])

      // Procesar triggers de imagen del backend (solo si no hay una imagen mostrándose)
      if (data.image_trigger && data.image_trigger.data && !showImageModal) {
        const imageData = `data:${data.image_trigger.mime_type || 'image/png'};base64,${data.image_trigger.data}`
        setCurrentImage(imageData)
        setShowImageModal(true)
        console.log('🖼️ Imagen activada:', data.image_trigger.name)
      }

      // Procesar triggers de sonido del backend
      if (data.sound_trigger && data.sound_trigger.data && !isMuted) {
        // Detener sonido anterior
        if (currentSound) {
          currentSound.pause()
          currentSound.currentTime = 0
          currentSound.src = '' // Limpiar la fuente
        }
        
        // Reproducir nuevo sonido
        const audio = new Audio(`data:${data.sound_trigger.mime_type || 'audio/mpeg'};base64,${data.sound_trigger.data}`)
        audio.volume = data.sound_trigger.volume || 0.5
        audio.loop = data.sound_trigger.loop || false
        audio.play().catch(err => console.error('Error reproduciendo sonido:', err))
        setCurrentSound(audio)
        console.log('🔊 Sonido activado:', data.sound_trigger.name)
      }

      // Actualizar memoria
      if (data.memory) {
        if (data.memory.current_location) {
          updateLocation(data.memory.current_location)
        }
        if (data.memory.story_progress !== undefined) {
          updateStoryProgress(data.memory.story_progress)
        }
      }

      // Detectar conversaciones con NPCs
      if (messageText.toLowerCase().includes('hablo') || messageText.toLowerCase().includes('dice')) {
        campaign.npcs.forEach((npc: any) => {
          if (messageText.toLowerCase().includes(npc.name.toLowerCase())) {
            addConversation(npc.name, messageText)
          }
        })
      }

      // Agregar evento importante
      if (data.response.includes('encuentras') || data.response.includes('completas') || data.response.includes('derrotas')) {
        addEvent({
          type: 'important',
          description: data.response.substring(0, 100),
          location: memory.current_location
        })
      }

    } catch (error: any) {
      const errorMessage: ChatMessage = {
        role: 'assistant',
        content: `Error: ${error.message || 'No se pudo conectar con el servidor'}`,
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setLoading(false)
    }
  }

  const handleSend = () => {
    sendMessage(input)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  if (!campaign) {
    return <div className="p-8">Campaña no encontrada</div>
  }

  return (
    <div className="flex h-screen">
      {/* Panel izquierdo - Chat */}
      <div className="flex-1 flex flex-col bg-dungeon-dark">
        <div className="bg-dungeon-darker border-b border-dungeon-accent/20 p-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-dungeon-gold">
              🎭 {campaign.name}
            </h2>
            <p className="text-sm text-gray-400">Modo Narrador Estricto</p>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                if (currentSound && !isMuted) {
                  currentSound.pause()
                  currentSound.currentTime = 0
                  setCurrentSound(null)
                }
                setIsMuted(!isMuted)
              }}
              className="bg-dungeon-dark hover:bg-dungeon-dark/80 text-white p-2 rounded-lg"
              title={isMuted ? "Activar sonido" : "Silenciar y detener"}
            >
              {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
            {currentSound && !currentSound.paused && !isMuted && (
              <button
                onClick={() => {
                  currentSound.pause()
                  currentSound.currentTime = 0
                  setCurrentSound(null)
                }}
                className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg"
                title="Detener sonido"
              >
                <VolumeX className="w-5 h-5" />
              </button>
            )}
            <button
              onClick={() => setShowDMManager(true)}
              className="bg-dungeon-accent hover:bg-dungeon-accent/80 text-white px-4 py-2 rounded-lg flex items-center space-x-2"
            >
              <Settings className="w-5 h-5" />
              <span>DM</span>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex ${
                message.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                className={`max-w-[80%] rounded-lg p-4 ${
                  message.role === 'user'
                    ? 'bg-dungeon-accent text-white'
                    : 'bg-dungeon-darker border border-dungeon-accent/20'
                }`}
              >
                <p className="whitespace-pre-wrap">{message.content}</p>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-dungeon-darker border border-dungeon-accent/20 rounded-lg p-4">
                <Loader2 className="w-5 h-5 animate-spin text-dungeon-accent" />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="bg-dungeon-darker border-t border-dungeon-accent/20 p-4">
          {/* Selector de dados */}
          <div className="mb-2 flex items-center space-x-2">
            <span className="text-sm text-gray-400">Dado:</span>
            <div className="flex flex-wrap gap-1">
              {diceTypes.map((dice) => (
                <button
                  key={dice.value}
                  onClick={() => setSelectedDice(dice.value)}
                  className={`px-2 py-1 text-xs font-semibold rounded transition-colors ${
                    selectedDice === dice.value
                      ? 'bg-dungeon-accent text-white'
                      : 'bg-dungeon-dark text-gray-300 hover:bg-dungeon-dark/80'
                  }`}
                >
                  {dice.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex space-x-2">
            <button
              onClick={() => rollDice(selectedDice)}
              disabled={loading}
              className="bg-dungeon-gold hover:bg-dungeon-gold/80 disabled:bg-gray-600 disabled:cursor-not-allowed text-dungeon-darker font-bold px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <Dice1 className="w-5 h-5" />
              <span>{selectedDice}</span>
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Escribe tu acción (solo acciones dentro de la historia)..."
              className="flex-1 bg-dungeon-dark border border-dungeon-accent/30 rounded-lg px-4 py-2 focus:outline-none focus:border-dungeon-accent"
              disabled={loading}
            />
            <button
              onClick={handleSend}
              disabled={loading || !input.trim()}
              className="bg-dungeon-accent hover:bg-dungeon-accent/80 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold px-6 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Panel derecho - Ficha del Personaje */}
      <div className="w-80 bg-dungeon-dark border-l border-dungeon-accent/20 p-4">
        <CharacterSheet />
      </div>

      {/* DM Manager */}
      {showDMManager && (
        <DMManager
          campaignId={campaignId}
          onClose={() => setShowDMManager(false)}
        />
      )}

      {/* Modal de Imagen */}
      {showImageModal && currentImage && (
        <div 
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowImageModal(false)
              setCurrentImage(null)
            }
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setShowImageModal(false)
              setCurrentImage(null)
            }
          }}
          tabIndex={-1}
        >
          <div className="relative max-w-4xl max-h-[90vh]">
            <button
              onClick={(e) => {
                e.stopPropagation()
                setShowImageModal(false)
                setCurrentImage(null)
              }}
              className="absolute top-4 right-4 bg-red-600 hover:bg-red-700 text-white rounded-full p-2 z-10 shadow-lg"
              title="Cerrar (ESC)"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={currentImage}
              alt="Imagen de la campaña"
              className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
        </div>
      )}
    </div>
  )
}

