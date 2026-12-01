'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, Dice1, Loader2, Image as ImageIcon } from 'lucide-react'
import CharacterSheet from './CharacterSheet'
import ImageGallery from './ImageGallery'
import { usePlayerStore } from '@/store/playerStore'

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  timestamp?: string
}

interface GameInterfaceProps {
  campaignId: string | null
  initialImages?: any[]
}

export default function GameInterface({ campaignId, initialImages = [] }: GameInterfaceProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content:
        '¡Bienvenido, aventurero! El Dungeon Master está listo para comenzar tu aventura. ¿Qué deseas hacer?',
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [lastDiceRoll, setLastDiceRoll] = useState<number | null>(null)
  const [lastDiceType, setLastDiceType] = useState<string>('d20')
  const [selectedDice, setSelectedDice] = useState<string>('d20')
  const [campaignImages, setCampaignImages] = useState<any[]>(initialImages)
  const [showImageGallery, setShowImageGallery] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const { player } = usePlayerStore()

  useEffect(() => {
    if (initialImages.length > 0) {
      setCampaignImages(initialImages)
    }
  }, [initialImages])
  
  const diceTypes = [
    { value: 'd4', label: 'd4', max: 4 },
    { value: 'd6', label: 'd6', max: 6 },
    { value: 'd8', label: 'd8', max: 8 },
    { value: 'd10', label: 'd10', max: 10 },
    { value: 'd12', label: 'd12', max: 12 },
    { value: 'd20', label: 'd20', max: 20 },
    { value: 'd100', label: 'd100', max: 100 },
  ]

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const rollDice = async (diceType: string = selectedDice) => {
    const diceConfig = diceTypes.find(d => d.value === diceType) || diceTypes.find(d => d.value === 'd20')!
    const roll = Math.floor(Math.random() * diceConfig.max) + 1
    setLastDiceRoll(roll)
    setLastDiceType(diceType)
    const message = `Tiré un ${diceType} y obtuve: ${roll}`
    
    // Enviar automáticamente la tirada
    if (player) {
      const userMessage: ChatMessage = {
        role: 'user',
        content: message,
        timestamp: new Date().toISOString(),
      }

      setMessages((prev) => [...prev, userMessage])
      setLoading(true)

      try {
        const response = await fetch('http://localhost:8000/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: `${message} (Tirada ${diceType}: ${roll})`,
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
            },
            chat_history: messages.map((m) => ({
              role: m.role,
              content: m.content,
              timestamp: m.timestamp,
            })),
            campaign_id: campaignId,
          }),
        })

        if (!response.ok) {
          throw new Error('Error al obtener respuesta del DM')
        }

        const data = await response.json()

        const assistantMessage: ChatMessage = {
          role: 'assistant',
          content: data.response,
          timestamp: data.timestamp,
        }

        setMessages((prev) => [...prev, assistantMessage])
        setLastDiceRoll(null)
        
        // Detectar items en la respuesta
        detectAndAddItems(data.response)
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
  }
  
  const detectAndAddItems = (responseText: string) => {
    if (!campaignId || !player) return
    
    // Buscar items mencionados en la respuesta
    const itemPatterns = [
      /Encuentras:\s*([^.!?]+)/i,
      /obtienes\s+([^.!?]+)/i,
      /recibes\s+([^.!?]+)/i,
      /ganas\s+([^.!?]+)/i,
    ]
    
    for (const pattern of itemPatterns) {
      const match = responseText.match(pattern)
      if (match) {
        const itemName = match[1].trim()
        if (itemName.length > 0 && itemName.length < 50) {
          usePlayerStore.getState().addItem(itemName)
        }
      }
    }
  }

  const handleSend = async () => {
    if (!input.trim() || loading || !player) return

    const userMessage: ChatMessage = {
      role: 'user',
      content: input,
      timestamp: new Date().toISOString(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      // Preparar el mensaje con la tirada de dados si existe
      let messageToSend = input
      if (lastDiceRoll !== null) {
        messageToSend = `${input} (Tirada: ${lastDiceRoll})`
        setLastDiceRoll(null)
      }

      const response = await fetch('http://localhost:8000/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: messageToSend,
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
          },
          chat_history: messages.map((m) => ({
            role: m.role,
            content: m.content,
            timestamp: m.timestamp,
          })),
          campaign_id: campaignId,
        }),
      })

      if (!response.ok) {
        throw new Error('Error al obtener respuesta del DM')
      }

      const data = await response.json()

      const assistantMessage: ChatMessage = {
        role: 'assistant',
        content: data.response,
        timestamp: data.timestamp,
      }

      setMessages((prev) => [...prev, assistantMessage])
      
      // Agregar items detectados automáticamente
      if (data.detected_items && data.detected_items.length > 0) {
        data.detected_items.forEach((item: string) => {
          usePlayerStore.getState().addItem(item)
        })
      }

      // Detectar items en la respuesta
      detectAndAddItems(data.response)
      
      // Detectar cambios en HP del jugador (si el DM menciona daño)
      const hpPatterns = [
        /pierdes\s+(\d+)\s+HP/i,
        /recibes\s+(\d+)\s+de\s+daño/i,
        /tus\s+HP\s+son\s+ahora\s+(\d+)/i,
      ]
      for (const pattern of hpPatterns) {
        const match = data.response.match(pattern)
        if (match) {
          const newHp = parseInt(match[1])
          if (!isNaN(newHp)) {
            usePlayerStore.getState().updateHp(newHp)
          }
        }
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

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="flex h-screen">
      {/* Panel izquierdo - Chat */}
      <div className="flex-1 flex flex-col bg-dungeon-dark">
        <div className="bg-dungeon-darker border-b border-dungeon-accent/20 p-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-dungeon-gold">
            🎲 Aventura en Curso
          </h2>
          {campaignImages.length > 0 && (
            <button
              onClick={() => setShowImageGallery(true)}
              className="bg-dungeon-accent hover:bg-dungeon-accent/80 text-white px-4 py-2 rounded-lg flex items-center space-x-2"
              title="Ver imágenes de la campaña"
            >
              <ImageIcon className="w-5 h-5" />
              <span>Imágenes ({campaignImages.length})</span>
            </button>
          )}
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
                  title={`Seleccionar ${dice.label}`}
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
              title={`Tirar ${selectedDice}`}
            >
              <Dice1 className="w-5 h-5" />
              <span>{selectedDice}</span>
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Escribe tu acción..."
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

      {/* Galería de imágenes */}
      {showImageGallery && (
        <ImageGallery
          images={campaignImages}
          onClose={() => setShowImageGallery(false)}
        />
      )}
    </div>
  )
}

