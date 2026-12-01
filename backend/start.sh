#!/bin/bash
echo "Iniciando servidor FastAPI..."
uvicorn main:app --reload --host 0.0.0.0 --port 8000

