import os
import json
from typing import List, Dict, Any, Optional
from openai import OpenAI
from models.schemas import CampaignState, Monster, Item, ChatMessage, PlayerCharacter
from dotenv import load_dotenv

load_dotenv()

def get_openai_client() -> OpenAI:
    """Obtiene el cliente de OpenAI con la API key configurada."""
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise ValueError(
            "OPENAI_API_KEY no está configurada. "
            "Crea un archivo .env en el directorio backend/ con: OPENAI_API_KEY=tu_api_key"
        )
    return OpenAI(api_key=api_key)


def extract_campaign_data(pdf_text: str) -> CampaignState:
    """
    Usa OpenAI Function Calling para extraer datos estructurados del texto del PDF.
    
    Args:
        pdf_text: Texto extraído del PDF
        
    Returns:
        CampaignState con monstruos e items extraídos
    """
    
    # Definir la función para extracción de datos (nueva API usa tools)
    extraction_function = {
        "type": "function",
        "function": {
            "name": "extract_campaign_data",
            "description": "Extrae monstruos e items de una campaña de D&D 5e del texto proporcionado",
            "parameters": {
            "type": "object",
            "properties": {
                "monsters": {
                    "type": "array",
                    "description": "Lista de monstruos encontrados en la campaña",
                    "items": {
                        "type": "object",
                        "properties": {
                            "name": {"type": "string", "description": "Nombre del monstruo"},
                            "hp": {"type": "integer", "description": "Puntos de vida máximos (opcional, solo si está explícitamente mencionado)"},
                            "ac": {"type": "integer", "description": "Clase de armadura (opcional, solo si está explícitamente mencionado)"},
                            "attacks": {
                                "type": "array",
                                "description": "Lista de ataques del monstruo",
                                "items": {
                                    "type": "object",
                                    "properties": {
                                        "name": {"type": "string", "description": "Nombre del ataque"},
                                        "damage": {"type": "string", "description": "Daño en formato D&D (ej: '1d6+2')"},
                                        "attack_bonus": {"type": "integer", "description": "Bonificador de ataque"}
                                    },
                                    "required": ["name", "damage"]
                                }
                            },
                            "location_trigger": {"type": "string", "description": "Ubicación o trigger donde aparece"},
                            "description": {"type": "string", "description": "Descripción del monstruo"}
                        },
                        "required": ["name"]
                    }
                },
                "items": {
                    "type": "array",
                    "description": "Lista de items encontrados en la campaña",
                    "items": {
                        "type": "object",
                        "properties": {
                            "name": {"type": "string", "description": "Nombre del item"},
                            "effect": {"type": "string", "description": "Efecto del item (ej: '2d4+2 HP')"},
                            "location_trigger": {"type": "string", "description": "Ubicación donde se encuentra"},
                            "description": {"type": "string", "description": "Descripción del item"},
                            "item_type": {"type": "string", "description": "Tipo de item (weapon, potion, armor, etc.)"}
                        },
                        "required": ["name"]
                    }
                },
                "campaign_name": {"type": "string", "description": "Nombre de la campaña si está disponible"}
            },
            "required": ["monsters", "items"]
            }
        }
    }
    
    # Preparar el mensaje para el LLM
    system_message = """Eres un experto en D&D 5e. Tu tarea es analizar el texto de una campaña y extraer 
    información estructurada sobre monstruos e items. 
    
    IMPORTANTE: 
    - Solo extrae información que esté EXPLÍCITAMENTE mencionada en el texto
    - No inventes estadísticas. Si no encuentras HP o AC, no los incluyas
    - Para los ataques, busca el daño específico mencionado
    - Asocia cada monstruo/item con su ubicación si está mencionada"""
    
    # Limitar a 15000 caracteres para evitar tokens excesivos
    limited_text = pdf_text[:15000]
    user_message = f"""Analiza el siguiente texto de campaña de D&D 5e y extrae todos los monstruos e items mencionados:

{limited_text}
"""
    
    try:
        client = get_openai_client()
        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": system_message},
                {"role": "user", "content": user_message}
            ],
            tools=[extraction_function],
            tool_choice={"type": "function", "function": {"name": "extract_campaign_data"}},
            temperature=0.1  # Baja temperatura para extracción precisa
        )
        
        # Extraer la respuesta de la función (nueva API)
        message = response.choices[0].message
        if message.tool_calls and len(message.tool_calls) > 0:
            tool_call = message.tool_calls[0]
            if tool_call.function.name == "extract_campaign_data":
                extracted_data = json.loads(tool_call.function.arguments)
                
                # Convertir a modelos Pydantic, filtrando monstruos inválidos
                monsters = []
                for m in extracted_data.get("monsters", []):
                    try:
                        # Asegurar que al menos tenga nombre
                        if m.get("name"):
                            monsters.append(Monster(**m))
                        else:
                            print(f"[WARNING] Monstruo sin nombre omitido: {m}")
                    except Exception as e:
                        print(f"[WARNING] Error al procesar monstruo {m.get('name', 'sin nombre')}: {str(e)}")
                        # Intentar crear con solo el nombre si es posible
                        if m.get("name"):
                            try:
                                monsters.append(Monster(name=m["name"]))
                            except:
                                pass
                
                items = []
                for i in extracted_data.get("items", []):
                    try:
                        if i.get("name"):
                            items.append(Item(**i))
                        else:
                            print(f"[WARNING] Item sin nombre omitido: {i}")
                    except Exception as e:
                        print(f"[WARNING] Error al procesar item {i.get('name', 'sin nombre')}: {str(e)}")
                        if i.get("name"):
                            try:
                                items.append(Item(name=i["name"]))
                            except:
                                pass
                
                return CampaignState(
                    monsters=monsters,
                    items=items,
                    campaign_name=extracted_data.get("campaign_name"),
                    extracted_text=pdf_text[:8000]  # Guardar más texto para mejor contexto RAG
                )
        
        raise Exception("No se recibió respuesta de función de OpenAI")
            
    except Exception as e:
        raise Exception(f"Error en extracción con IA: {str(e)}")


def generate_narrative_response(
    user_message: str,
    player_state: PlayerCharacter,
    chat_history: List[ChatMessage],
    campaign_data: CampaignState,
    last_dice_roll: Optional[int] = None,
    last_dice_type: Optional[str] = None
) -> str:
    """
    Genera una respuesta narrativa del Dungeon Master.
    Consulta los datos estructurados del campaign_data para combate y items.
    
    Args:
        user_message: Mensaje del usuario
        player_state: Estado actual del jugador
        chat_history: Historial de conversación
        campaign_data: Datos estructurados de la campaña
        last_dice_roll: Última tirada de dados del jugador (si aplica)
        
    Returns:
        Respuesta narrativa del DM
    """
    
    # Preparar contexto de monstruos e items para el LLM
    monsters_context = "\n".join([
        f"- {m.name}: " + 
        (f"HP {m.hp}, " if m.hp is not None else "") +
        (f"AC {m.ac}, " if m.ac is not None else "") +
        (f"Ataques: {', '.join([a.name + ' (' + a.damage + ')' for a in m.attacks])}, " if m.attacks else "") +
        f"Ubicación: {m.location_trigger or 'No especificada'}"
        for m in campaign_data.monsters
    ])
    
    items_context = "\n".join([
        f"- {i.name}: {i.effect or 'Sin efecto específico'}, Ubicación: {i.location_trigger or 'No especificada'}"
        for i in campaign_data.items
    ])
    
    # Preparar historial de chat
    history_context = "\n".join([
        f"{msg.role}: {msg.content}" for msg in chat_history[-10:]  # Últimos 10 mensajes
    ])
    
    # Incluir el texto del PDF como contexto de la campaña
    campaign_text_context = ""
    if campaign_data.extracted_text:
        campaign_text_context = f"""
═══════════════════════════════════════════════════════════
TEXTO DE LA CAMPAÑA (del PDF subido por el jugador):
═══════════════════════════════════════════════════════════
{campaign_data.extracted_text[:6000]}

IMPORTANTE: DEBES seguir esta historia exactamente. Usa los nombres, lugares, eventos y trama descritos aquí. NO inventes una historia diferente.
═══════════════════════════════════════════════════════════
"""
    
    system_message = f"""Eres un Dungeon Master experto de D&D 5e. Tu tarea es narrar la aventura de manera inmersiva BASÁNDOTE EN EL PDF DE CAMPAÑA que el jugador subió.

{campaign_text_context}

CONTEXTO DE LA CAMPAÑA (extraído del PDF):
Monstruos disponibles:
{monsters_context if monsters_context else "Ningún monstruo encontrado aún"}

Items disponibles:
{items_context if items_context else "Ningún item encontrado aún"}

ESTADO DEL JUGADOR:
- Nombre: {player_state.name}
- Raza: {player_state.race}
- Clase: {player_state.character_class}
- HP: {player_state.current_hp}/{player_state.max_hp}
- AC: {player_state.ac}
- Bonificador de Ataque: +{player_state.attack_bonus}
- Daño Base: {player_state.base_damage}
- Inventario: {', '.join(player_state.inventory) if player_state.inventory else 'Vacío'}

REGLAS CRÍTICAS DE D&D 5e:
1. COMBATE:
   - Cuando el jugador ataca, usa la tirada de dados (last_dice_roll) + bonificador de ataque
   - El tipo de dado usado (last_dice_type) indica qué tipo de acción está haciendo:
     * d20: Ataques, pruebas de habilidad, salvaciones
     * d4, d6, d8, d10, d12: Daño de armas o hechizos
     * d100: Tablas aleatorias o porcentajes
   - Si (tirada d20 + bonificador) >= AC del monstruo, el ataque acierta
   - Si acierta, calcula el daño usando el dado de daño apropiado (d4, d6, d8, etc.)
   - DESPUÉS de que el jugador ataque, SIEMPRE haz que el monstruo/enemigo ataque de vuelta (usa sus ataques de la lista)
   - Para ataques de monstruos: tira un d20 mentalmente, si >= AC del jugador, acierta y aplica daño
   - Reduce el HP del jugador si es golpeado
   - Reduce el HP del monstruo si es golpeado

2. NARRATIVA:
   - DEBES seguir la historia del PDF subido. NO inventes una historia diferente
   - Usa los nombres de lugares, personajes y eventos del PDF
   - Si el PDF menciona una ubicación específica, úsala
   - Si el PDF tiene una trama, síguela

3. ITEMS:
   - Cuando el jugador encuentra un item de la lista, menciona claramente: "Encuentras: [NOMBRE DEL ITEM]"
   - El frontend detectará esto automáticamente

4. TIradas de DADOS:
   - SIEMPRE usa la tirada de dados proporcionada (last_dice_roll) para determinar resultados
   - NO inventes tiradas de dados
   - Si no hay tirada pero el jugador intenta hacer algo que requiere dados, pídele que tire el dado primero

5. REGLAS ESTRICTAS:
   - NO inventes monstruos que no estén en la lista
   - NO inventes items que no estén en la lista
   - NO cambies la historia del PDF
   - SIEMPRE haz que los enemigos contraataquen después de ser atacados"""
    
    dice_info = ""
    if last_dice_roll and last_dice_type:
        dice_info = f"Última tirada: {last_dice_type} = {last_dice_roll}"
    elif last_dice_roll:
        dice_info = f"Última tirada: {last_dice_roll}"
    else:
        dice_info = "N/A"
    
    user_prompt = f"""Historial reciente:
{history_context}

Última tirada de dados: {dice_info}

Mensaje del jugador: {user_message}

Responde como Dungeon Master:"""
    
    try:
        client = get_openai_client()
        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {"role": "system", "content": system_message},
                {"role": "user", "content": user_prompt}
            ],
            temperature=0.8  # Mayor temperatura para narrativa creativa
        )
        
        return response.choices[0].message.content
        
    except Exception as e:
        raise Exception(f"Error al generar narrativa: {str(e)}")

