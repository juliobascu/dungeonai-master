from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import os
import json
import uuid
from typing import Optional
from models.schemas import CampaignState, ChatRequest, ChatMessage, PlayerCharacter
from models.campaign_template import CampaignTemplate, GameMemory
from services.narrative_service import generate_strict_narrative, validate_player_action

app = FastAPI(title="DungeonAI Master API", version="2.0.0")

# Configurar CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Almacenamiento en memoria (en producción usar DB)
campaigns_storage: dict[str, CampaignTemplate] = {}
game_memories: dict[str, GameMemory] = {}


@app.get("/")
async def root():
    return {"message": "DungeonAI Master API v2.0", "status": "running"}


@app.get("/health")
async def health_check():
    import os
    has_api_key = bool(os.getenv("OPENAI_API_KEY"))
    return {
        "status": "healthy",
        "api_key_configured": has_api_key,
        "message": "API key configurada" if has_api_key else "API key NO configurada"
    }


@app.post("/campaign/create")
async def create_campaign(campaign: dict):
    """Crea una nueva campaña desde el template del frontend"""
    try:
        # Si viene un ID del frontend, usarlo; si no, generar uno nuevo
        campaign_id = campaign.get("id") or str(uuid.uuid4())
        
        # Remover el ID del dict antes de crear el template (no es parte del schema)
        campaign_data = {k: v for k, v in campaign.items() if k != "id"}
        campaign_template = CampaignTemplate(**campaign_data)
        campaigns_storage[campaign_id] = campaign_template
        
        # Inicializar memoria del juego
        game_memories[campaign_id] = GameMemory()
        
        return {
            "campaign_id": campaign_id,
            "message": "Campaña creada exitosamente"
        }
    except Exception as e:
        import traceback
        print(f"Error al crear campaña: {str(e)}")
        print(traceback.format_exc())
        raise HTTPException(status_code=500, detail=f"Error al crear campaña: {str(e)}")


@app.post("/chat/strict")
async def chat_strict(request: dict):
    """
    Endpoint para el modo narrador estricto.
    Recibe: mensaje, player_state, campaign_id, game_memory
    """
    try:
        campaign_id = request.get("campaign_id")
        if not campaign_id:
            raise HTTPException(status_code=400, detail="campaign_id es requerido")
        
        campaign_template = campaigns_storage.get(campaign_id)
        if not campaign_template:
            # Si la campaña no está en el backend, intentar crearla desde el frontend
            campaign_data = request.get("campaign_data")
            if campaign_data:
                try:
                    campaign_id_from_data = campaign_data.get("id") or campaign_id
                    campaign_data_clean = {k: v for k, v in campaign_data.items() if k != "id"}
                    campaign_template = CampaignTemplate(**campaign_data_clean)
                    campaigns_storage[campaign_id] = campaign_template
                    game_memories[campaign_id] = GameMemory()
                    print(f"Campaña {campaign_id} creada dinámicamente desde el frontend")
                except Exception as e:
                    print(f"Error al crear campaña dinámicamente: {str(e)}")
                    raise HTTPException(status_code=404, detail=f"Campaña no encontrada y no se pudo crear: {str(e)}")
            else:
                raise HTTPException(status_code=404, detail=f"Campaña {campaign_id} no encontrada en el servidor. Por favor, recarga la página o crea la campaña nuevamente.")
        
        game_memory = game_memories.get(campaign_id, GameMemory())
        
        # Validar acción del jugador
        player_state = PlayerCharacter(**request["player_state"])
        is_valid, error = validate_player_action(
            request["message"],
            player_state,
            game_memory
        )
        
        if not is_valid:
            return {
                "response": error,
                "should_continue": False,
                "sound_trigger": None,
                "image_trigger": None,
                "memory_update": None
            }
        
        # Generar narrativa estricta
        result = generate_strict_narrative(
            user_message=request["message"],
            player_state=player_state,
            chat_history=[ChatMessage(**m) for m in request.get("chat_history", [])],
            campaign_template=campaign_template,
            game_memory=game_memory,
            last_dice_roll=request.get("last_dice_roll"),
            last_dice_type=request.get("last_dice_type")
        )
        
        # Actualizar memoria si hay progreso
        if result.get("next_section") is not None:
            game_memory.story_progress = result["next_section"]
            game_memories[campaign_id] = game_memory
        
        return {
            **result,
            "memory": game_memory.model_dump()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        import traceback
        error_trace = traceback.format_exc()
        print(f"Error en chat/strict: {str(e)}")
        print(error_trace)
        raise HTTPException(status_code=500, detail=f"Error interno del servidor: {str(e)}")


@app.post("/memory/update")
async def update_memory(request: dict):
    """Actualiza la memoria del juego"""
    try:
        campaign_id = request.get("campaign_id")
        if not campaign_id:
            raise HTTPException(status_code=400, detail="campaign_id es requerido")
        
        if campaign_id not in game_memories:
            game_memories[campaign_id] = GameMemory()
        
        memory = game_memories[campaign_id]
        
        # Actualizar campos según request
        if "event" in request:
            memory.important_events.append(request["event"])
        if "conversation" in request:
            npc_name = request.get("npc_name")
            if npc_name:
                if npc_name not in memory.npc_conversations:
                    memory.npc_conversations[npc_name] = []
                memory.npc_conversations[npc_name].append(request["conversation"])
        if "location" in request:
            memory.current_location = request["location"]
        if "player_info" in request:
            info = request["player_info"]
            memory.player_name = info.get("name")
            memory.player_money = info.get("money")
            memory.player_abilities = info.get("abilities", [])
            memory.player_items = info.get("items", [])
        
        game_memories[campaign_id] = memory
        
        return {"success": True, "memory": memory.model_dump()}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")


@app.get("/campaign/{campaign_id}")
async def get_campaign(campaign_id: str):
    """Obtiene una campaña por su ID"""
    campaign = campaigns_storage.get(campaign_id)
    if not campaign:
        raise HTTPException(status_code=404, detail="Campaña no encontrada")
    
    return {
        "campaign": campaign.model_dump(),
        "memory": game_memories.get(campaign_id, GameMemory()).model_dump()
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
