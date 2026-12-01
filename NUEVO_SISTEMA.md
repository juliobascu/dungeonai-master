# 🎲 DungeonAI Master - Nuevo Sistema

## 📋 Resumen del Cambio

El sistema ahora funciona con **templates estructurados** en lugar de extraer datos de PDFs. Esto permite un control total sobre la campaña, imágenes, sonidos y progreso.

## 🎯 Características Principales

### 1. **Constructor de Campañas**
- Crea campañas estructuradas con secciones (INTRODUCCIÓN, NPC, ENCUENTRO, etc.)
- Define palabras clave (triggers) para cada sección
- Agrega NPCs con ubicaciones y diálogos
- Todo se guarda en localStorage

### 2. **Panel de Administración de DM**
- Sube imágenes y asócialas con triggers
- Sube sonidos/música y configura volumen y loop
- Las imágenes y sonidos se reproducen automáticamente según el progreso

### 3. **Modo Narrador Estricto**
- El DM **SOLO** puede narrar la historia
- No puede responder preguntas fuera del contexto
- Sigue la estructura de la campaña paso a paso
- No puede inventar cosas que no estén en la campaña

### 4. **Sistema de Memoria**
- Guarda conversaciones importantes con NPCs
- Recuerda eventos importantes
- Guarda el progreso de la historia
- Recuerda el nombre del jugador y sus estadísticas

### 5. **Validación de Habilidades/Items**
- Valida que el jugador tenga las habilidades/items que intenta usar
- Si intenta usar algo que no tiene, el sistema lo rechaza
- Ejemplo: "No tienes un hacha divina en tu inventario"

### 6. **Sistema de Audio Automático**
- Reproduce música/sonidos cuando se activan los triggers
- Control de volumen y loop por sonido
- Botón de silenciar

### 7. **LocalStorage**
- Todo se guarda localmente (campañas, memoria, personaje)
- No requiere base de datos
- Persistencia entre sesiones

## 🚀 Flujo de Uso

1. **Crear Campaña**: Usa el Constructor de Campañas
2. **Configurar DM**: Sube imágenes y sonidos, configura triggers
3. **Crear Personaje**: Define tu personaje con habilidades e items
4. **Jugar**: El modo narrador estricto guía la historia

## 📝 Formato de Template

Las campañas se estructuran con secciones:
- `INTRODUCCIÓN`: Inicio de la campaña
- `NPC`: Encuentros con personajes
- `ENCUENTRO`: Eventos especiales
- `COMBATE`: Batallas
- `LOOT`: Recompensas
- `DECISIÓN`: Puntos de elección
- `FINAL`: Fin de la campaña

Cada sección tiene:
- Tipo de sección
- Contenido narrativo
- Palabras clave (triggers)
- Orden en la historia

## 🎵 Sistema de Audio

Los sonidos se activan cuando el texto del DM contiene las palabras clave configuradas. Por ejemplo:
- Trigger: "combate" → Reproduce música de batalla
- Trigger: "pueblo" → Reproduce música de pueblo
- Trigger: "dungeon" → Reproduce música de mazmorra

## 💾 Almacenamiento

- **Campañas**: `localStorage.getItem('campaigns')`
- **Memoria del juego**: `localStorage.getItem('gameMemory')`
- **Personaje**: Zustand store (persistido)

## 🔧 Endpoints del Backend

- `POST /campaign/create`: Crea una campaña desde template
- `POST /chat/strict`: Modo narrador estricto
- `POST /memory/update`: Actualiza la memoria del juego
- `GET /campaign/{id}`: Obtiene una campaña

## 📦 Próximos Pasos

1. Mejorar el editor de templates (WYSIWYG)
2. Sistema de guardado/carga de partidas
3. Exportar/importar campañas
4. Sistema de logros
5. Estadísticas de juego

