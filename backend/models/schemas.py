from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any


class Attack(BaseModel):
    name: str = Field(..., description="Nombre del ataque")
    damage: str = Field(..., description="Daño en formato D&D (ej: '1d6+2')")
    attack_bonus: Optional[int] = Field(None, description="Bonificador de ataque")


class Monster(BaseModel):
    name: str = Field(..., description="Nombre del monstruo")
    hp: Optional[int] = Field(None, description="Puntos de vida máximos")
    ac: Optional[int] = Field(None, description="Clase de armadura")
    attacks: List[Attack] = Field(default_factory=list, description="Lista de ataques del monstruo")
    location_trigger: Optional[str] = Field(None, description="Ubicación o trigger donde aparece este monstruo")
    description: Optional[str] = Field(None, description="Descripción del monstruo")
    stats: Optional[Dict[str, Any]] = Field(default_factory=dict, description="Estadísticas adicionales")


class Item(BaseModel):
    name: str = Field(..., description="Nombre del item")
    effect: Optional[str] = Field(None, description="Efecto del item (ej: '2d4+2 HP')")
    location_trigger: Optional[str] = Field(None, description="Ubicación donde se encuentra este item")
    description: Optional[str] = Field(None, description="Descripción del item")
    item_type: Optional[str] = Field(None, description="Tipo de item (weapon, potion, armor, etc.)")


class CampaignImage(BaseModel):
    id: str
    page: int
    index: int
    data: str  # Base64 encoded
    format: str
    width: int
    height: int
    size: int
    mime_type: str
    category: Optional[str] = Field(None, description="Categoría de la imagen (mapa, enemigo, item, etc.)")
    associated_entity: Optional[str] = Field(None, description="Entidad asociada (nombre de monstruo, item, etc.)")
    description: Optional[str] = Field(None, description="Descripción de la imagen")


class CampaignState(BaseModel):
    monsters: List[Monster] = Field(default_factory=list, description="Lista de monstruos extraídos")
    items: List[Item] = Field(default_factory=list, description="Lista de items extraídos")
    images: List[CampaignImage] = Field(default_factory=list, description="Imágenes extraídas del PDF")
    campaign_name: Optional[str] = Field(None, description="Nombre de la campaña")
    extracted_text: Optional[str] = Field(None, description="Texto extraído del PDF")


class PlayerCharacter(BaseModel):
    name: str
    race: str
    character_class: str
    max_hp: int
    current_hp: int
    ac: int
    attack_bonus: int
    base_damage: str
    inventory: List[str] = Field(default_factory=list)
    money: Optional[int] = Field(default=0, description="Dinero del jugador")
    abilities: Optional[List[str]] = Field(default_factory=list, description="Habilidades del jugador")
    equipment: Optional[Dict[str, Any]] = Field(default_factory=dict, description="Equipo del jugador")


class ChatMessage(BaseModel):
    role: str  # "user" o "assistant"
    content: str
    timestamp: Optional[str] = None


class ChatRequest(BaseModel):
    message: str
    player_state: PlayerCharacter
    chat_history: List[ChatMessage] = Field(default_factory=list)
    campaign_id: Optional[str] = None

