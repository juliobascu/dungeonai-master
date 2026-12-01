'use client'

import { useState } from 'react'
import { X, Map, Sword, User, Package, Image as ImageIcon } from 'lucide-react'

interface CampaignImage {
  id: string
  page: number
  data: string
  format: string
  width: number
  height: number
  mime_type?: string
  category?: string
  associated_entity?: string
  description?: string
}

interface ImageGalleryProps {
  images: CampaignImage[]
  onClose: () => void
}

const categoryIcons = {
  mapa: Map,
  enemigo: Sword,
  item: Package,
  personaje: User,
  otro: ImageIcon,
}

const categoryColors = {
  mapa: 'bg-blue-900/30 border-blue-500',
  enemigo: 'bg-red-900/30 border-red-500',
  item: 'bg-yellow-900/30 border-yellow-500',
  personaje: 'bg-green-900/30 border-green-500',
  otro: 'bg-gray-900/30 border-gray-500',
}

export default function ImageGallery({ images, onClose }: ImageGalleryProps) {
  const [selectedImage, setSelectedImage] = useState<CampaignImage | null>(null)
  const [filter, setFilter] = useState<string>('todos')

  const filteredImages = filter === 'todos' 
    ? images 
    : images.filter(img => img.category === filter)

  const categories = ['todos', ...Array.from(new Set(images.map(img => img.category || 'otro')))]

  if (images.length === 0) {
    return null
  }

  return (
    <>
      {/* Modal de imagen ampliada */}
      {selectedImage && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4" onClick={() => setSelectedImage(null)}>
          <div className="relative max-w-7xl max-h-full">
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute top-4 right-4 bg-dungeon-accent hover:bg-dungeon-accent/80 text-white p-2 rounded-full z-10"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={`data:${selectedImage.mime_type || 'image/png'};base64,${selectedImage.data}`}
              alt={selectedImage.description || 'Imagen de campaña'}
              className="max-w-full max-h-[90vh] object-contain rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />
            {selectedImage.description && (
              <div className="mt-4 text-center text-white">
                <p className="text-sm">{selectedImage.description}</p>
                {selectedImage.associated_entity && (
                  <p className="text-xs text-gray-400 mt-1">Asociado con: {selectedImage.associated_entity}</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Galería */}
      <div className="fixed inset-0 bg-black/80 z-40 flex flex-col">
        <div className="bg-dungeon-darker border-b border-dungeon-accent/20 p-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-dungeon-gold">
            🖼️ Galería de Imágenes
          </h2>
          <button
            onClick={onClose}
            className="bg-dungeon-accent hover:bg-dungeon-accent/80 text-white p-2 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filtros */}
        <div className="bg-dungeon-dark border-b border-dungeon-accent/20 p-4">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => {
              const Icon = cat === 'todos' ? ImageIcon : categoryIcons[cat as keyof typeof categoryIcons] || ImageIcon
              return (
                <button
                  key={cat}
                  onClick={() => setFilter(cat)}
                  className={`px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors ${
                    filter === cat
                      ? 'bg-dungeon-accent text-white'
                      : 'bg-dungeon-darker text-gray-300 hover:bg-dungeon-darker/80'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="capitalize">{cat}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Grid de imágenes */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredImages.map((img) => {
              const Icon = categoryIcons[img.category as keyof typeof categoryIcons] || ImageIcon
              const colorClass = categoryColors[img.category as keyof typeof categoryColors] || categoryColors.otro
              
              return (
                <div
                  key={img.id}
                  className={`${colorClass} border rounded-lg overflow-hidden cursor-pointer hover:scale-105 transition-transform`}
                  onClick={() => setSelectedImage(img)}
                >
                  <div className="relative aspect-square">
                    <img
                      src={`data:${img.mime_type || 'image/png'};base64,${img.data}`}
                      alt={img.description || 'Imagen'}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 right-2 bg-black/70 rounded-full p-1">
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                  </div>
                  <div className="p-2">
                    <p className="text-xs text-gray-300 truncate">
                      {img.description || 'Sin descripción'}
                    </p>
                    {img.associated_entity && (
                      <p className="text-xs text-dungeon-gold mt-1">
                        {img.associated_entity}
                      </p>
                    )}
                    <p className="text-xs text-gray-500 mt-1">
                      Página {img.page}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </>
  )
}

