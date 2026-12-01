'use client'

import { Heart, Shield, Sword, Package, Edit2 } from 'lucide-react'
import { usePlayerStore } from '@/store/playerStore'
import { useState } from 'react'

export default function CharacterSheet() {
  const { player, updateHp, addItem, removeItem } = usePlayerStore()
  const [editingHp, setEditingHp] = useState(false)
  const [hpInput, setHpInput] = useState('')

  if (!player) {
    return (
      <div className="bg-dungeon-darker rounded-lg p-6 border border-dungeon-accent/20">
        <p className="text-gray-400">No hay personaje creado</p>
      </div>
    )
  }

  const handleHpEdit = () => {
    if (editingHp) {
      const newHp = parseInt(hpInput)
      if (!isNaN(newHp)) {
        updateHp(newHp)
      }
      setEditingHp(false)
    } else {
      setHpInput(player.currentHp.toString())
      setEditingHp(true)
    }
  }

  const handleHpBlur = () => {
    const newHp = parseInt(hpInput)
    if (!isNaN(newHp)) {
      updateHp(newHp)
    }
    setEditingHp(false)
  }

  const hpPercentage = (player.currentHp / player.maxHp) * 100
  const hpColor =
    hpPercentage > 60
      ? 'bg-green-500'
      : hpPercentage > 30
      ? 'bg-yellow-500'
      : 'bg-red-500'

  return (
    <div className="bg-dungeon-darker rounded-lg p-6 border border-dungeon-accent/20 h-full">
      <h3 className="text-xl font-bold mb-4 text-dungeon-gold">
        {player.name}
      </h3>

      <div className="space-y-4">
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2 text-sm font-semibold">
              <Heart className="w-4 h-4" />
              <span>Puntos de Vida</span>
            </div>
            <button
              onClick={handleHpEdit}
              className="text-dungeon-accent hover:text-dungeon-accent/80"
            >
              <Edit2 className="w-4 h-4" />
            </button>
          </div>
          {editingHp ? (
            <input
              type="number"
              value={hpInput}
              onChange={(e) => setHpInput(e.target.value)}
              onBlur={handleHpBlur}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleHpEdit()
              }}
              min="0"
              max={player.maxHp}
              className="w-full bg-dungeon-dark border border-dungeon-accent/30 rounded px-2 py-1 focus:outline-none focus:border-dungeon-accent"
              autoFocus
            />
          ) : (
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-lg font-bold">
                  {player.currentHp} / {player.maxHp}
                </span>
              </div>
              <div className="w-full bg-dungeon-dark rounded-full h-2">
                <div
                  className={`${hpColor} h-2 rounded-full transition-all`}
                  style={{ width: `${hpPercentage}%` }}
                />
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="flex items-center space-x-2 text-sm font-semibold mb-1">
              <Shield className="w-4 h-4" />
              <span>AC</span>
            </div>
            <p className="text-lg font-bold">{player.ac}</p>
          </div>

          <div>
            <div className="flex items-center space-x-2 text-sm font-semibold mb-1">
              <Sword className="w-4 h-4" />
              <span>Ataque</span>
            </div>
            <p className="text-lg font-bold">+{player.attackBonus}</p>
          </div>
        </div>

        <div>
          <div className="flex items-center space-x-2 text-sm font-semibold mb-1">
            <Sword className="w-4 h-4" />
            <span>Daño</span>
          </div>
          <p className="text-lg">{player.baseDamage}</p>
        </div>

        <div>
          <div className="flex items-center space-x-2 text-sm font-semibold mb-2">
            <Package className="w-4 h-4" />
            <span>Inventario</span>
          </div>
          {player.inventory.length > 0 ? (
            <div className="space-y-1">
              {player.inventory.map((item, index) => (
                <div
                  key={index}
                  className="bg-dungeon-dark rounded px-3 py-2 flex items-center justify-between"
                >
                  <span className="text-sm">{item}</span>
                  <button
                    onClick={() => removeItem(item)}
                    className="text-red-400 hover:text-red-300 text-xs"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-sm">Inventario vacío</p>
          )}
        </div>

        <div className="pt-2 border-t border-dungeon-accent/20">
          <p className="text-xs text-gray-400">
            {player.race} • {player.characterClass}
          </p>
        </div>
      </div>
    </div>
  )
}

