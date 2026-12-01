import os
import json
from typing import List, Dict, Any, Optional
from openai import OpenAI
from models.schemas import PlayerCharacter, ChatMessage
from models.campaign_template import CampaignTemplate, GameMemory
from dotenv import load_dotenv

load_dotenv()

def get_openai_client() -> OpenAI:
    """Obtiene el cliente de OpenAI con la API key configurada."""
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise ValueError("OPENAI_API_KEY no está configurada")
    return OpenAI(api_key=api_key)


def validate_player_action(
    action: str,
    player_state: PlayerCharacter,
    game_memory: GameMemory
) -> tuple:
    """
    Valida si el jugador puede realizar una acción basándose en sus habilidades/items.
    
    Returns:
        (is_valid, error_message)
    """
    action_lower = action.lower()
    
    # Buscar menciones de habilidades/items que no tiene
    if "hacha divina" in action_lower or "divine axe" in action_lower:
        if "hacha divina" not in [i.lower() for i in player_state.inventory]:
            return False, "No tienes un hacha divina en tu inventario."
    
    # Validar habilidades mencionadas
    if "habilidad" in action_lower or "ability" in action_lower:
        # Extraer nombre de habilidad mencionada
        for ability in game_memory.player_abilities:
            if ability.lower() in action_lower:
                return True, None
        # Si menciona una habilidad pero no la tiene
        if "usar" in action_lower or "uso" in action_lower:
            return False, "No tienes esa habilidad. Revisa tus habilidades disponibles."
    
    # Validar items mencionados
    if "usar" in action_lower or "uso" in action_lower:
        for item in player_state.inventory:
            if item.lower() in action_lower:
                return True, None
    
    return True, None


def generate_strict_narrative(
    user_message: str,
    player_state: PlayerCharacter,
    chat_history: List[ChatMessage],
    campaign_template: CampaignTemplate,
    game_memory: GameMemory,
    last_dice_roll: Optional[int] = None,
    last_dice_type: Optional[str] = None
) -> Dict[str, Any]:
    """
    Genera narrativa en modo estricto - solo puede narrar la historia, no puede salirse.
    """
    
    # Validar acción del jugador
    is_valid, validation_error = validate_player_action(user_message, player_state, game_memory)
    if not is_valid:
        return {
            "response": f"❌ {validation_error}",
            "should_continue": False,
            "sound_trigger": None,
            "image_trigger": None
        }
    
    # Preparar contexto de memoria
    memory_context = f"""
MEMORIA DEL JUEGO:
- Nombre del jugador: {game_memory.player_name or player_state.name}
- Ubicación actual: {game_memory.current_location or 'Desconocida'}
- Progreso en la historia: {game_memory.story_progress}
- Misiones completadas: {', '.join(game_memory.completed_quests) if game_memory.completed_quests else 'Ninguna'}
- Último evento importante: {game_memory.last_important_thing or 'Ninguno'}

CONVERSACIONES CON NPCs:
{json.dumps(game_memory.npc_conversations, indent=2, ensure_ascii=False)}

EVENTOS IMPORTANTES RECIENTES:
{chr(10).join([f"- {e['description']} ({e.get('location', 'N/A')})" for e in game_memory.important_events[-5:]])}
"""
    
    # Obtener sección actual de la campaña
    current_section = None
    if game_memory.story_progress < len(campaign_template.sections):
        current_section = campaign_template.sections[game_memory.story_progress]
    
    # Preparar contexto de la campaña
    images_info = ""
    if campaign_template.images:
        images_info = f"""
IMÁGENES DISPONIBLES (con sus triggers):
{chr(10).join([f"- {img.get('name', 'Sin nombre')}: triggers={img.get('triggers', [])}" for img in campaign_template.images])}
"""
    
    sounds_info = ""
    if campaign_template.sounds:
        sounds_info = f"""
SONIDOS/MÚSICA DISPONIBLES (con sus triggers):
{chr(10).join([f"- {sound.get('name', 'Sin nombre')}: triggers={sound.get('triggers', [])}" for sound in campaign_template.sounds])}
"""
    
    campaign_context = f"""
CAMPAÑA: {campaign_template.name}

INTRODUCCIÓN:
{campaign_template.introduction}

SECCIÓN ACTUAL ({current_section.section_type if current_section else 'FINAL'}):
{current_section.content if current_section else 'La aventura ha llegado a su fin.'}

NPCs DISPONIBLES:
{chr(10).join([f"- {npc.name}: {npc.description} (Ubicación: {npc.location})" for npc in campaign_template.npcs])}
{images_info}
{sounds_info}
"""
    
    # Preparar estado del jugador
    money = getattr(player_state, 'money', 0) or 0
    abilities = getattr(player_state, 'abilities', None) or []
    equipment = getattr(player_state, 'equipment', None) or {}
    
    player_context = f"""
ESTADO DEL JUGADOR:
- Nombre: {player_state.name}
- HP: {player_state.current_hp}/{player_state.max_hp}
- AC: {player_state.ac}
- Dinero: {money} monedas de oro
- Habilidades: {', '.join(abilities) if abilities else 'Ninguna'}
- Inventario: {', '.join(player_state.inventory) if player_state.inventory else 'Vacío'}
- Equipo: {json.dumps(equipment, ensure_ascii=False)}
"""
    
    system_message = f"""Eres un Dungeon Master en MODO NARRADOR ESTRICTO. Tu única función es narrar la historia de la campaña.

REGLAS CRÍTICAS:
1. MODO NARRADOR ESTRICTO: NO puedes salirte de la historia. NO puedes responder preguntas fuera del contexto.
2. SOLO narras: Si el jugador pregunta algo fuera de la historia, responde: "Como Dungeon Master, solo puedo narrar la historia. ¿Qué deseas hacer en la aventura?"
3. SIGUE LA SECCIÓN ACTUAL: Debes narrar basándote en la sección actual de la campaña.
4. VALIDA HABILIDADES/ITEMS: Si el jugador intenta usar algo que no tiene, díselo claramente.
5. PROGRESO: Avanza la historia según las acciones del jugador.
6. MEMORIA: Usa la memoria del juego para recordar eventos importantes.
7. NO INVENTES: No inventes cosas que no estén en la campaña.
8. TRIGGERS DE IMÁGENES Y SONIDOS: Si tu narrativa menciona algo que coincide con un trigger de imagen o sonido, el sistema lo activará automáticamente. Por ejemplo, si hay un trigger "cueva" y mencionas "entras a la cueva", la imagen se mostrará.

{campaign_context}

{memory_context}

{player_context}

Última tirada: {f"{last_dice_type} = {last_dice_roll}" if last_dice_roll else "N/A"}

Mensaje del jugador: {user_message}

Responde SOLO como narrador de la historia. NO respondas preguntas fuera del contexto."""
    
    try:
        client = get_openai_client()
        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": system_message},
                {"role": "user", "content": user_message}
            ],
            temperature=0.7
        )
        
        response_text = response.choices[0].message.content
        
        # Detectar triggers de sonido/imagen
        sound_trigger = None
        image_trigger = None
        
        # Buscar triggers en la respuesta
        for sound in campaign_template.sounds:
            if any(trigger in response_text.lower() for trigger in sound.get('triggers', [])):
                sound_trigger = sound
                break
        
        for image in campaign_template.images:
            if any(trigger in response_text.lower() for trigger in image.get('triggers', [])):
                image_trigger = image
                break
        
        return {
            "response": response_text,
            "should_continue": True,
            "sound_trigger": sound_trigger,
            "image_trigger": image_trigger,
            "next_section": game_memory.story_progress + 1 if current_section else None
        }
        
    except Exception as e:
        return {
            "response": f"Error al generar narrativa: {str(e)}",
            "should_continue": False,
            "sound_trigger": None,
            "image_trigger": None
        }

