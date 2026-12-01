# 🚀 Inicio Rápido - DungeonAI Master

## Instalación del Backend (5-10 minutos)

### Opción 1: Script Automático (Recomendado)

1. Abre una terminal **CMD** (no PowerShell) en el directorio `backend`
2. Ejecuta:
   ```cmd
   install_complete.bat
   ```
3. Espera a que termine (NO cierres la ventana)

### Opción 2: Manual

1. Abre PowerShell en el directorio `backend`
2. Activa el entorno virtual:
   ```powershell
   .\venv\Scripts\Activate.ps1
   ```
3. Instala dependencias:
   ```powershell
   pip install -r requirements.txt
   ```
   ⚠️ Esto puede tardar varios minutos. NO canceles el proceso.

### Configurar API Key

Crea un archivo `.env` en `backend/` con:
```
OPENAI_API_KEY=tu_api_key_de_openai
```

### Iniciar el Servidor

```powershell
cd backend
.\venv\Scripts\Activate.ps1
uvicorn main:app --reload
```

El servidor estará en: http://localhost:8000

---

## Instalación del Frontend

1. Abre una terminal en el directorio `frontend`
2. Instala dependencias:
   ```bash
   npm install
   ```
3. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```

La aplicación estará en: http://localhost:3000

---

## Verificar que Todo Funciona

1. Backend: Visita http://localhost:8000/docs (debe mostrar Swagger UI)
2. Frontend: Visita http://localhost:3000 (debe mostrar la pantalla de subida de PDF)

---

## Solución de Problemas

### Error: "No module named pip"
```powershell
python -m ensurepip --upgrade
```

### Error: PowerShell bloquea scripts
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### La instalación se cancela
- Usa CMD en lugar de PowerShell
- Ejecuta `install_complete.bat` directamente
- NO canceles el proceso, puede tardar 5-10 minutos

