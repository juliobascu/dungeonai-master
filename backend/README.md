# DungeonAI Master - Backend

Backend FastAPI para la aplicación DungeonAI Master.

## Configuración

1. Instalar dependencias:
```bash
pip install -r requirements.txt
```

2. Configurar variables de entorno:
```bash
cp .env.example .env
# Editar .env y agregar tu OPENAI_API_KEY
```

3. Ejecutar el servidor:
```bash
uvicorn main:app --reload
```

El servidor estará disponible en `http://localhost:8000`

## Endpoints

- `POST /upload`: Sube un PDF de campaña y extrae datos estructurados
- `POST /chat`: Endpoint para el game loop con narrativa del DM
- `GET /campaign/{campaign_id}`: Obtiene datos de una campaña

## Documentación API

Una vez que el servidor esté corriendo, visita:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

