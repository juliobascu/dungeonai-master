'use client'

import { useState } from 'react'
import { User, Shield, Heart, Sword, Save } from 'lucide-react'
import { usePlayerStore } from '@/store/playerStore'

interface CharacterCreationProps {
  onCharacterCreated: () => void
}

export default function CharacterCreation({
  onCharacterCreated,
}: CharacterCreationProps) {
  const [formData, setFormData] = useState({
    name: '',
    race: '',
    characterClass: '',
    maxHp: '',
    ac: '',
    attackBonus: '',
    baseDamage: '',
  })

  const setPlayer = usePlayerStore((state) => state.setPlayer)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    // Validar que todos los campos estén llenos
    if (!formData.name || !formData.race || !formData.characterClass || 
        !formData.maxHp || !formData.ac || !formData.attackBonus || !formData.baseDamage) {
      alert('Por favor, completa todos los campos')
      return
    }

    const player = {
      name: formData.name,
      race: formData.race,
      characterClass: formData.characterClass,
      maxHp: parseInt(formData.maxHp) || 0,
      currentHp: parseInt(formData.maxHp) || 0,
      ac: parseInt(formData.ac) || 0,
      attackBonus: parseInt(formData.attackBonus) || 0,
      baseDamage: formData.baseDamage,
      inventory: [],
      money: 0,
      abilities: [], // Se pueden agregar después
      equipment: {}
    }

    console.log('Creando personaje:', player)
    setPlayer(player)
    
    // Pequeño delay para asegurar que el store se actualice
    setTimeout(() => {
      console.log('Personaje guardado, llamando onCharacterCreated')
      onCharacterCreated()
    }, 100)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  return (
    <div className="bg-dungeon-darker rounded-lg p-8 border border-dungeon-accent/20 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-6 text-dungeon-gold">
        Crear Personaje
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="flex items-center space-x-2 text-sm font-semibold mb-2">
            <User className="w-4 h-4" />
            <span>Nombre del Personaje</span>
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className="w-full bg-dungeon-dark border border-dungeon-accent/30 rounded-lg px-4 py-2 focus:outline-none focus:border-dungeon-accent"
            placeholder="Ej: Aragon el Valiente"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="flex items-center space-x-2 text-sm font-semibold mb-2">
              <span>Raza</span>
            </label>
            <input
              type="text"
              name="race"
              value={formData.race}
              onChange={handleChange}
              required
              className="w-full bg-dungeon-dark border border-dungeon-accent/30 rounded-lg px-4 py-2 focus:outline-none focus:border-dungeon-accent"
              placeholder="Ej: Humano, Elfo, Enano..."
            />
          </div>

          <div>
            <label className="flex items-center space-x-2 text-sm font-semibold mb-2">
              <span>Clase</span>
            </label>
            <input
              type="text"
              name="characterClass"
              value={formData.characterClass}
              onChange={handleChange}
              required
              className="w-full bg-dungeon-dark border border-dungeon-accent/30 rounded-lg px-4 py-2 focus:outline-none focus:border-dungeon-accent"
              placeholder="Ej: Guerrero, Mago, Pícaro..."
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="flex items-center space-x-2 text-sm font-semibold mb-2">
              <Heart className="w-4 h-4" />
              <span>HP Máximo</span>
            </label>
            <input
              type="number"
              name="maxHp"
              value={formData.maxHp}
              onChange={handleChange}
              required
              min="1"
              className="w-full bg-dungeon-dark border border-dungeon-accent/30 rounded-lg px-4 py-2 focus:outline-none focus:border-dungeon-accent"
              placeholder="Ej: 20"
            />
          </div>

          <div>
            <label className="flex items-center space-x-2 text-sm font-semibold mb-2">
              <Shield className="w-4 h-4" />
              <span>Clase de Armadura (AC)</span>
            </label>
            <input
              type="number"
              name="ac"
              value={formData.ac}
              onChange={handleChange}
              required
              min="1"
              className="w-full bg-dungeon-dark border border-dungeon-accent/30 rounded-lg px-4 py-2 focus:outline-none focus:border-dungeon-accent"
              placeholder="Ej: 15"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="flex items-center space-x-2 text-sm font-semibold mb-2">
              <Sword className="w-4 h-4" />
              <span>Bonificador de Ataque (+X)</span>
            </label>
            <input
              type="number"
              name="attackBonus"
              value={formData.attackBonus}
              onChange={handleChange}
              required
              className="w-full bg-dungeon-dark border border-dungeon-accent/30 rounded-lg px-4 py-2 focus:outline-none focus:border-dungeon-accent"
              placeholder="Ej: 5"
            />
          </div>

          <div>
            <label className="flex items-center space-x-2 text-sm font-semibold mb-2">
              <Sword className="w-4 h-4" />
              <span>Daño Base</span>
            </label>
            <input
              type="text"
              name="baseDamage"
              value={formData.baseDamage}
              onChange={handleChange}
              required
              className="w-full bg-dungeon-dark border border-dungeon-accent/30 rounded-lg px-4 py-2 focus:outline-none focus:border-dungeon-accent"
              placeholder="Ej: 1d8+3"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-dungeon-accent hover:bg-dungeon-accent/80 text-white font-bold py-3 px-6 rounded-lg flex items-center justify-center space-x-2 transition-colors"
        >
          <Save className="w-5 h-5" />
          <span>Crear Personaje</span>
        </button>
      </form>
    </div>
  )
}

