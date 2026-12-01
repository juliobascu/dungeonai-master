@echo off
echo ========================================
echo Instalacion Completa de Dependencias
echo ========================================
echo.
echo Este proceso puede tardar 5-10 minutos.
echo Por favor, NO cierres esta ventana.
echo.
pause

cd /d %~dp0
call venv\Scripts\activate.bat

echo.
echo Instalando dependencias...
echo.

python -m pip install --upgrade pip
python -m pip install -r requirements.txt

echo.
echo ========================================
echo Verificando instalacion...
echo ========================================
echo.

python -c "import fastapi; print('✓ FastAPI instalado')"
python -c "import openai; print('✓ OpenAI instalado')"
python -c "import pypdf; print('✓ PyPDF instalado')"
python -c "import langchain; print('✓ LangChain instalado')"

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

