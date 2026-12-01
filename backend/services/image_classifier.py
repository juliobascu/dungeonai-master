import os
import base64
from typing import List, Dict, Any
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

def get_openai_client() -> OpenAI:
    """Obtiene el cliente de OpenAI con la API key configurada."""
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise ValueError("OPENAI_API_KEY no está configurada")
    return OpenAI(api_key=api_key)


def classify_and_associate_images(
    images: List[Dict[str, Any]],
    monsters: List[Dict[str, Any]],
    items: List[Dict[str, Any]]
) -> List[Dict[str, Any]]:
    """
    Usa visión de OpenAI para clasificar imágenes y asociarlas con entidades.
    
    Args:
        images: Lista de imágenes extraídas del PDF
        monsters: Lista de monstruos extraídos
        items: Lista de items extraídos
        
    Returns:
        Lista de imágenes con categorías y asociaciones
    """
    if not images:
        return []
    
    client = get_openai_client()
    classified_images = []
    
    # Preparar lista de nombres de monstruos e items para el contexto
    monster_names = [m.get("name", "") for m in monsters]
    item_names = [i.get("name", "") for i in items]
    
    for img in images:
        try:
            # Decodificar la imagen
            image_data = base64.b64decode(img["data"])
            
            # Crear el prompt para clasificación
            system_prompt = """Eres un experto en analizar imágenes de campañas de D&D 5e. 
            Clasifica cada imagen en una de estas categorías:
            - "mapa": Mapas de ubicaciones, dungeons, ciudades
            - "enemigo": Ilustraciones de monstruos, enemigos, NPCs hostiles
            - "item": Objetos, armas, armaduras, pociones
            - "personaje": Personajes jugadores o NPCs amigables
            - "decorativo": Ilustraciones decorativas sin importancia para el juego
            - "otro": Cualquier otra cosa
            
            Si es un enemigo o item, intenta asociarlo con un nombre de la lista proporcionada.
            Responde SOLO con JSON: {"category": "categoria", "associated_entity": "nombre o null", "description": "breve descripción"}"""
            
            user_prompt = f"""Analiza esta imagen del PDF de campaña.
            
            Monstruos encontrados: {', '.join(monster_names) if monster_names else 'Ninguno'}
            Items encontrados: {', '.join(item_names) if item_names else 'Ninguno'}
            
            Clasifica la imagen y asóciala si es relevante."""
            
            response = client.chat.completions.create(
                model="gpt-4o",  # gpt-4o tiene visión
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": [
                        {"type": "text", "text": user_prompt},
                        {
                            "type": "image_url",
                            "image_url": {
                                "url": f"data:{img.get('mime_type', 'image/png')};base64,{img['data']}"
                            }
                        }
                    ]}
                ],
                max_tokens=200,
                temperature=0.1
            )
            
            # Parsear respuesta (puede ser JSON o texto)
            response_text = response.choices[0].message.content
            import json
            try:
                # Intentar extraer JSON de la respuesta
                if "{" in response_text:
                    json_start = response_text.find("{")
                    json_end = response_text.rfind("}") + 1
                    json_str = response_text[json_start:json_end]
                    classification = json.loads(json_str)
                else:
                    # Si no hay JSON, crear clasificación básica
                    classification = {
                        "category": "otro",
                        "associated_entity": None,
                        "description": response_text[:100]
                    }
            except:
                classification = {
                    "category": "otro",
                    "associated_entity": None,
                    "description": response_text[:100] if response_text else "Sin descripción"
                }
            
            # Agregar clasificación a la imagen
            img["category"] = classification.get("category", "otro")
            img["associated_entity"] = classification.get("associated_entity")
            img["description"] = classification.get("description", "")
            
            classified_images.append(img)
            
        except Exception as e:
            print(f"Error clasificando imagen {img.get('id', 'unknown')}: {str(e)}")
            # Agregar imagen sin clasificar
            img["category"] = "otro"
            img["associated_entity"] = None
            img["description"] = "Error al clasificar"
            classified_images.append(img)
    
    return classified_images

