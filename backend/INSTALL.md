# Guía de Instalación del Backend

## Pasos de Instalación

### 1. Crear y Activar Entorno Virtual

**Windows (PowerShell):**
```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
```

**Windows (CMD):**
```cmd
cd backend
python -m venv venv
venv\Scripts\activate
```

**Linux/Mac:**
```bash
cd backend
python -m venv venv
source venv/bin/activate
```

### 2. Instalar Dependencias

```bash
pip install -r requirements.txt
```

**Nota:** La instalación puede tardar varios minutos ya que descarga muchos paquetes.

### 3. Configurar Variables de Entorno

Crea un archivo `.env` en el directorio `backend/` con el siguiente contenido:

```
OPENAI_API_KEY=tu_api_key_de_openai_aqui
```

**Importante:** Reemplaza `tu_api_key_de_openai_aqui` con tu API key real de OpenAI.

### 4. Iniciar el Servidor

```bash
uvicorn main:app --reload
```

O usa el script proporcionado:
- Windows: `start.bat`
- Linux/Mac: `chmod +x start.sh && ./start.sh`

El servidor estará disponible en: `http://localhost:8000`

### 5. Verificar Instalación

Visita:
- API: http://localhost:8000
- Documentación Swagger: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Solución de Problemas

### Error: "No module named pip"
Si el venv no tiene pip, reinstala el venv:
```bash
python -m venv --upgrade venv
```

### Error: "Cannot install -r requirements.txt"
Asegúrate de tener Python 3.8 o superior:
```bash
python --version
```

### Error de permisos en PowerShell
Si PowerShell bloquea la ejecución de scripts:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

