#!/bin/bash

clear

echo "============================================================"
echo ""
echo "  SISTEMA DE GESTION DE CARROCERIAS v1.0"
echo ""
echo "============================================================"
echo ""

# Verificar Python
if ! command -v python3 &> /dev/null; then
    echo "[ERROR] Python 3 no esta instalado"
    echo ""
    echo "Instala Python 3.8+ usando:"
    echo "  Ubuntu/Debian: sudo apt-get install python3 python3-venv"
    echo "  macOS: brew install python3"
    exit 1
fi

PYTHON_VERSION=$(python3 -c 'import sys; print(f"{sys.version_info.major}.{sys.version_info.minor}")')
echo "[OK] Python $PYTHON_VERSION encontrado"
echo ""

# Verificar si existe venv
if [ ! -d "venv" ]; then
    echo "[*] Creando entorno virtual..."
    python3 -m venv venv
    if [ $? -ne 0 ]; then
        echo "[ERROR] No se pudo crear el entorno virtual"
        exit 1
    fi
    echo "[OK] Entorno virtual creado"
    echo ""
fi

# Activar venv
echo "[*] Activando entorno virtual..."
source venv/bin/activate
if [ $? -ne 0 ]; then
    echo "[ERROR] No se pudo activar el entorno virtual"
    exit 1
fi
echo "[OK] Entorno virtual activado"
echo ""

# Instalar/actualizar dependencias
echo "[*] Instalando/actualizando dependencias..."
pip install -r requirements.txt -q
if [ $? -ne 0 ]; then
    echo "[ERROR] No se pudieron instalar las dependencias"
    exit 1
fi
echo "[OK] Dependencias instaladas"
echo ""

# Iniciar servidor
echo "============================================================"
echo "[*] Iniciando servidor FastAPI en puerto 8000"
echo "============================================================"
echo ""
echo "Acceder a: http://localhost:8000"
echo "Documentacion: http://localhost:8000/docs"
echo ""
echo "Presiona CTRL+C para detener el servidor"
echo ""

python3 -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
