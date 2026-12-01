# Configuración del Backend

## Variables de Entorno

Crea un archivo `.env` en el directorio `backend/` con el siguiente contenido:

```
OPENAI_API_KEY=tu_api_key_de_openai_aqui
```

## Instalación Rápida

1. **Crear entorno virtual** (recomendado):
```bash
python -m venv venv
```

2. **Activar entorno virtual**:
   - Windows: `venv\Scripts\activate`
   - Linux/Mac: `source venv/bin/activate`

3. **Instalar dependencias**:
```bash
pip install -r requirements.txt
```

4. **Configurar .env**:
   - Copia el contenido de arriba y agrega tu API key de OpenAI

5. **Ejecutar servidor**:
```bash
uvicorn main:app --reload
```

O usa los scripts proporcionados:
- Windows: `start.bat`
- Linux/Mac: `chmod +x start.sh && ./start.sh`

## Verificar Instalación

Una vez que el servidor esté corriendo, visita:
- API: http://localhost:8000
- Documentación Swagger: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

