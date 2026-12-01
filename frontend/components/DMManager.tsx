'use client'

import { useState, useRef } from 'react'
import { Upload, Music, Image as ImageIcon, Save, X, Play } from 'lucide-react'
import { useCampaignStore } from '@/store/campaignStore'
import { compressImage, needsCompression } from '@/utils/imageCompression'

interface DMManagerProps {
  campaignId: string
  onClose: () => void
}

export default function DMManager({ campaignId, onClose }: DMManagerProps) {
  const { campaigns, updateCampaign } = useCampaignStore()
  const campaign = campaigns.find(c => c.id === campaignId)
  
  const [images, setImages] = useState<any[]>(campaign?.images || [])
  const [sounds, setSounds] = useState<any[]>(campaign?.sounds || [])
  const fileInputRef = useRef<HTMLInputElement>(null)
  const soundInputRef = useRef<HTMLInputElement>(null)

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    // Procesar archivos uno por uno para evitar sobrecarga
    for (const file of Array.from(files)) {
      if (file.type.startsWith('image/')) {
        try {
          // Comprimir si es necesario
          let imageData: string
          let mimeType: string
          
          if (needsCompression(file)) {
            console.log(`Comprimiendo imagen ${file.name}...`)
            const compressed = await compressImage(file)
            imageData = compressed.data
            mimeType = compressed.mime_type
            console.log(`Imagen comprimida: ${compressed.originalSize} -> ${compressed.compressedSize} bytes`)
          } else {
            // Si es pequeña, usar directamente
            const reader = new FileReader()
            const base64 = await new Promise<string>((resolve, reject) => {
              reader.onload = (event) => resolve(event.target?.result as string)
              reader.onerror = reject
              reader.readAsDataURL(file)
            })
            imageData = base64.split(',')[1]
            mimeType = file.type
          }
          
          const newImage = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            name: file.name,
            data: imageData,
            mime_type: mimeType,
            triggers: [],
            section: null
          }
          setImages(prev => [...prev, newImage])
        } catch (error) {
          console.error(`Error procesando imagen ${file.name}:`, error)
          alert(`Error al procesar ${file.name}: ${error}`)
        }
      }
    }
  }

  const handleSoundUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    // Limitar tamaño de archivos de audio (máximo 2MB por archivo)
    const MAX_AUDIO_SIZE = 2 * 1024 * 1024 // 2MB

    for (const file of Array.from(files)) {
      if (file.type.startsWith('audio/')) {
        if (file.size > MAX_AUDIO_SIZE) {
          alert(`El archivo ${file.name} es demasiado grande (${(file.size / 1024 / 1024).toFixed(2)}MB). Máximo permitido: 2MB`)
          continue
        }

        try {
          const reader = new FileReader()
          const base64 = await new Promise<string>((resolve, reject) => {
            reader.onload = (event) => resolve(event.target?.result as string)
            reader.onerror = reject
            reader.readAsDataURL(file)
          })
          
          const newSound = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            name: file.name,
            data: base64.split(',')[1],
            mime_type: file.type,
            triggers: [],
            loop: false,
            volume: 0.5
          }
          setSounds(prev => [...prev, newSound])
        } catch (error) {
          console.error(`Error procesando sonido ${file.name}:`, error)
          alert(`Error al procesar ${file.name}: ${error}`)
        }
      }
    }
  }

  const saveChanges = () => {
    if (campaign) {
      updateCampaign(campaignId, {
        images,
        sounds
      })
      alert('Cambios guardados exitosamente')
    }
  }

  if (!campaign) {
    return <div>Campaña no encontrada</div>
  }

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
      <div className="bg-dungeon-darker rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto border border-dungeon-accent/20">
        <div className="sticky top-0 bg-dungeon-darker border-b border-dungeon-accent/20 p-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-dungeon-gold">
            🎭 Administrador de DM - {campaign.name}
          </h2>
          <button
            onClick={onClose}
            className="text-dungeon-accent hover:text-dungeon-accent/80"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Gestión de Imágenes */}
          <div>
            <h3 className="text-xl font-bold mb-4 text-dungeon-gold flex items-center space-x-2">
              <ImageIcon className="w-6 h-6" />
              <span>Imágenes</span>
            </h3>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="bg-dungeon-accent hover:bg-dungeon-accent/80 text-white px-4 py-2 rounded-lg flex items-center space-x-2 mb-4"
            >
              <Upload className="w-5 h-5" />
              <span>Subir Imágenes</span>
            </button>
            <div className="grid grid-cols-3 gap-4">
              {images.map((img) => (
                <div key={img.id} className="bg-dungeon-dark rounded-lg overflow-hidden relative">
                  <img
                    src={`data:${img.mime_type};base64,${img.data}`}
                    alt={img.name}
                    className="w-full h-32 object-cover"
                  />
                  <button
                    onClick={() => {
                      if (confirm(`¿Eliminar ${img.name}?`)) {
                        setImages(images.filter(i => i.id !== img.id))
                      }
                    }}
                    className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 text-white rounded-full p-1"
                    title="Eliminar imagen"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <div className="p-2">
                    <p className="text-xs text-gray-300 truncate">{img.name}</p>
                    <p className="text-xs text-gray-500">
                      {(img.data?.length || 0) > 0 
                        ? `${Math.round((img.data.length * 3) / 4 / 1024)}KB` 
                        : '0KB'}
                    </p>
                    <input
                      type="text"
                      placeholder="Triggers (separados por comas)"
                      value={img.triggers?.join(', ') || ''}
                      onChange={(e) => {
                        const newImages = images.map(i =>
                          i.id === img.id
                            ? { ...i, triggers: e.target.value.split(',').map(t => t.trim()) }
                            : i
                        )
                        setImages(newImages)
                      }}
                      className="w-full mt-2 bg-dungeon-darker border border-dungeon-accent/30 rounded px-2 py-1 text-xs"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Gestión de Sonidos */}
          <div>
            <h3 className="text-xl font-bold mb-4 text-dungeon-gold flex items-center space-x-2">
              <Music className="w-6 h-6" />
              <span>Sonidos y Música</span>
            </h3>
            <input
              ref={soundInputRef}
              type="file"
              accept="audio/*"
              multiple
              onChange={handleSoundUpload}
              className="hidden"
            />
            <button
              onClick={() => soundInputRef.current?.click()}
              className="bg-dungeon-accent hover:bg-dungeon-accent/80 text-white px-4 py-2 rounded-lg flex items-center space-x-2 mb-4"
            >
              <Upload className="w-5 h-5" />
              <span>Subir Sonidos/Música</span>
            </button>
            <div className="space-y-2">
              {sounds.map((sound) => (
                <div key={sound.id} className="bg-dungeon-dark rounded-lg p-4 flex items-center justify-between relative">
                  <button
                    onClick={() => {
                      if (confirm(`¿Eliminar ${sound.name}?`)) {
                        setSounds(sounds.filter(s => s.id !== sound.id))
                      }
                    }}
                    className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 text-white rounded-full p-1"
                    title="Eliminar sonido"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <div className="flex-1">
                    <p className="text-sm font-semibold">{sound.name}</p>
                    <p className="text-xs text-gray-500">
                      {(sound.data?.length || 0) > 0 
                        ? `${Math.round((sound.data.length * 3) / 4 / 1024)}KB` 
                        : '0KB'}
                    </p>
                    <input
                      type="text"
                      placeholder="Triggers (separados por comas)"
                      value={sound.triggers?.join(', ') || ''}
                      onChange={(e) => {
                        const newSounds = sounds.map(s =>
                          s.id === sound.id
                            ? { ...s, triggers: e.target.value.split(',').map(t => t.trim()) }
                            : s
                        )
                        setSounds(newSounds)
                      }}
                      className="w-full mt-2 bg-dungeon-darker border border-dungeon-accent/30 rounded px-2 py-1 text-xs"
                    />
                    <div className="flex items-center space-x-4 mt-2">
                      <label className="text-xs text-gray-400 flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={sound.loop || false}
                          onChange={(e) => {
                            const newSounds = sounds.map(s =>
                              s.id === sound.id ? { ...s, loop: e.target.checked } : s
                            )
                            setSounds(newSounds)
                          }}
                        />
                        <span>Repetir</span>
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.1"
                        value={sound.volume || 0.5}
                        onChange={(e) => {
                          const newSounds = sounds.map(s =>
                            s.id === sound.id ? { ...s, volume: parseFloat(e.target.value) } : s
                          )
                          setSounds(newSounds)
                        }}
                        className="flex-1"
                      />
                      <span className="text-xs text-gray-400">Vol: {Math.round((sound.volume || 0.5) * 100)}%</span>
                    </div>
                  </div>
                  <audio
                    src={`data:${sound.mime_type};base64,${sound.data}`}
                    controls
                    className="ml-4"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Botón de guardar */}
          <div className="flex justify-end">
            <button
              onClick={saveChanges}
              className="bg-dungeon-gold hover:bg-dungeon-gold/80 text-dungeon-darker font-bold px-6 py-3 rounded-lg flex items-center space-x-2"
            >
              <Save className="w-5 h-5" />
              <span>Guardar Cambios</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

