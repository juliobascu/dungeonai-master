from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any


class CampaignSection(BaseModel):
    """Sección de una campaña con formato estructurado"""
    section_type: str = Field(..., description="Tipo de sección: INTRODUCCIÓN, NPC, ENCUENTRO, LOOT, etc.")
    content: str = Field(..., description="Contenido de la sección")
    triggers: List[str] = Field(default_factory=list, description="Palabras clave que activan esta sección")
    order: Optional[int] = Field(None, description="Orden de la sección en la campaña")


class NPCData(BaseModel):
    """Datos de un NPC"""
    name: str
    description: str
    location: str
    dialogue: Dict[str, str] = Field(default_factory=dict, description="Diálogos del NPC")
    quests: List[str] = Field(default_factory=list, description="Misiones que da el NPC")
    image_id: Optional[str] = None


class CampaignTemplate(BaseModel):
    """Template completo de una campaña"""
    name: str
    introduction: str
    sections: List[CampaignSection] = Field(default_factory=list)
    npcs: List[NPCData] = Field(default_factory=list)
    encounters: List[Dict[str, Any]] = Field(default_factory=list, description="Encuentros/combates")
    loot_tables: Dict[str, List[str]] = Field(default_factory=dict, description="Tablas de loot por ubicación")
    images: List[Dict[str, Any]] = Field(default_factory=list, description="Imágenes asociadas a secciones")
    sounds: List[Dict[str, Any]] = Field(default_factory=list, description="Sonidos/música asociados")
    story_progression: List[str] = Field(default_factory=list, description="Progresión de la historia")


class GameMemory(BaseModel):
    """Memoria del juego - conversaciones y eventos importantes"""
    player_name: Optional[str] = None
    important_events: List[Dict[str, Any]] = Field(default_factory=list)
    npc_conversations: Dict[str, List[str]] = Field(default_factory=dict, description="Conversaciones con NPCs")
    completed_quests: List[str] = Field(default_factory=list)
    current_location: Optional[str] = None
    story_progress: int = Field(default=0, description="Progreso en la historia (índice)")
    last_important_thing: Optional[str] = None

