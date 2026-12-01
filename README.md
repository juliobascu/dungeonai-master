# 🎲 DungeonAI Master

MVP de una aplicación web que permite jugar D&D 5e con IA como Dungeon Master. Sube un PDF de campaña, crea tu personaje y comienza tu aventura.

## 🚀 Características

- **Extracción Inteligente de PDFs**: Usa OpenAI Function Calling para extraer monstruos e items de campañas de D&D 5e
- **Dungeon Master con IA**: GPT-4o actúa como DM, consultando datos estructurados para combate y narrativa
- **Sistema de Combate**: El DM usa estadísticas reales extraídas del PDF (no alucina datos)
- **Interfaz Moderna**: UI construida con Next.js 14, Tailwind CSS y Lucide React

## 📁 Estructura del Proyecto

```
dnD/
├── backend/              # FastAPI Backend
│   ├── models/          # Modelos Pydantic
│   ├── services/        # Servicios (PDF, IA)
│   ├── main.py          # Aplicación FastAPI
│   └── requirements.txt
├── frontend/            # Next.js Frontend
│   ├── app/            # App Router
│   ├── components/     # Componentes React
│   ├── store/          # Zustand store
│   └── package.json
└── README.md
```

## 🛠️ Tech Stack

### Backend
- **FastAPI**: Framework web moderno y rápido
- **OpenAI API (GPT-4o)**: Para extracción de datos y narrativa
- **PyPDF**: Extracción de texto de PDFs
- **Pydantic**: Validación de datos y modelos

### Frontend
- **Next.js 14**: Framework React con App Router
- **Tailwind CSS**: Estilos utilitarios
- **Zustand**: Gestión de estado
- **Lucide React**: Iconos

## 📦 Instalación

### Backend

1. Navegar al directorio backend:
```bash
cd backend
```

2. Crear entorno virtual (recomendado):
```bash
python -m venv venv
# Windows
venv\Scripts\activate
# Linux/Mac
source venv/bin/activate
```

3. Instalar dependencias:
```bash
pip install -r requirements.txt
```

4. Configurar variables de entorno:
```bash
# Crear archivo .env en backend/
OPENAI_API_KEY=tu_api_key_aqui
```

5. Ejecutar el servidor:
```bash
uvicorn main:app --reload
```

El servidor estará disponible en `http://localhost:8000`

### Frontend

1. Navegar al directorio frontend:
```bash
cd frontend
```

2. Instalar dependencias:
```bash
npm install
```

3. Ejecutar el servidor de desarrollo:
```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:3000`

## 🎮 Uso

1. **Subir PDF**: En la pantalla inicial, sube un PDF de campaña de D&D 5e
2. **Crear Personaje**: Completa el formulario con los datos de tu personaje
3. **Jugar**: Interactúa con el Dungeon Master a través del chat
4. **Tirar Dados**: Usa el botón d20 para simular tiradas
5. **Gestionar HP**: Edita tus puntos de vida directamente en la ficha

## 🔧 API Endpoints

### `POST /upload`
Sube un PDF y extrae datos estructurados (monstruos, items).

**Request**: `multipart/form-data` con campo `pdf_file`

**Response**:
```json
{
  "campaign_id": "uuid",
  "campaign_name": "Nombre de la campaña",
  "monsters": [...],
  "items": [...]
}
```

### `POST /chat`
Envía un mensaje al Dungeon Master y recibe una respuesta narrativa.

**Request**:
```json
{
  "message": "Ataco al goblin",
  "player_state": {...},
  "chat_history": [...],
  "campaign_id": "uuid"
}
```

**Response**:
```json
{
  "response": "Narrativa del DM...",
  "timestamp": "..."
}
```

### `GET /campaign/{campaign_id}`
Obtiene los datos de una campaña por su ID.

## 📝 Notas

- El sistema usa **datos estructurados** extraídos del PDF para evitar alucinaciones
- Los combates se resuelven usando las estadísticas reales de los monstruos
- El inventario se actualiza automáticamente cuando el DM menciona items encontrados
- El estado del jugador se mantiene en el frontend (Zustand store)

## 🔮 Mejoras Futuras

- [ ] Persistencia de campañas en base de datos
- [ ] Sistema de guardado/carga de partidas
- [ ] Soporte para múltiples jugadores
- [ ] Visualización de mapa de la campaña
- [ ] Sistema de tiradas de dados más robusto
- [ ] Integración con D&D Beyond API

## 📄 Licencia

Este es un proyecto MVP para demostración.

