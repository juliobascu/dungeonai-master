@echo off
echo ========================================
echo Instalacion de DungeonAI Master Backend
echo ========================================
echo.

echo [1/4] Creando entorno virtual...
if exist venv (
    echo El entorno virtual ya existe.
) else (
    python -m venv venv
    echo Entorno virtual creado.
)
echo.

echo [2/4] Activando entorno virtual...
call venv\Scripts\activate.bat
echo.

echo [3/4] Instalando dependencias...
echo Esto puede tardar varios minutos...
pip install -r requirements.txt
echo.

echo [4/4] Verificando instalacion...
python -c "import fastapi; print('FastAPI instalado correctamente')"
python -c "import openai; print('OpenAI instalado correctamente')"
echo.

echo ========================================
echo Instalacion completada!
echo ========================================
echo.
echo IMPORTANTE: Crea un archivo .env en este directorio con:
echo OPENAI_API_KEY=tu_api_key_aqui
echo.
echo Para iniciar el servidor, ejecuta:
echo uvicorn main:app --reload
echo.
pause

