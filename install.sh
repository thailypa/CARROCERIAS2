#!/bin/bash

# Script de instalacion para macOS/Linux
clear

echo "============================================================"
echo ""
echo "  INSTALADOR - SISTEMA DE CARROCERIAS v1.0"
echo ""
echo "============================================================"
echo ""

# Verificar Python
if ! command -v python3 &> /dev/null; then
    echo "[ERROR] Python 3 no esta instalado"
    echo ""
    echo "Instala Python 3.8+ usando:"
    echo "  Ubuntu/Debian: sudo apt-get install python3 python3-venv python3-pip"
    echo "  macOS: brew install python3"
    exit 1
fi

PYTHON_VERSION=$(python3 --version)
echo "[OK] $PYTHON_VERSION encontrado"
echo ""

# Crear venv
echo "[*] Creando entorno virtual..."
if [ -d "venv" ]; then
    echo "[OK] Entorno virtual ya existe"
else
    python3 -m venv venv
    if [ $? -ne 0 ]; then
        echo "[ERROR] No se pudo crear venv"
        exit 1
    fi
    echo "[OK] Entorno virtual creado"
fi
echo ""

# Activar venv
source venv/bin/activate
if [ $? -ne 0 ]; then
    echo "[ERROR] No se pudo activar venv"
    exit 1
fi

# Upgrade pip
echo "[*] Actualizando pip..."
python -m pip install --upgrade pip -q
if [ $? -ne 0 ]; then
    echo "[ERROR] No se pudo actualizar pip"
    exit 1
fi
echo "[OK] pip actualizado"
echo ""

# Instalar dependencias
echo "[*] Instalando dependencias..."
pip install -r requirements.txt -q
if [ $? -ne 0 ]; then
    echo "[ERROR] No se pudieron instalar dependencias"
    echo ""
    echo "Intenta ejecutar manualmente:"
    echo "  python -m pip install --upgrade pip"
    echo "  pip install -r requirements.txt"
    exit 1
fi
echo "[OK] Dependencias instaladas"
echo ""

# Inicializar BD
echo "[*] Verificando base de datos..."
if [ -f "carrocerias.db" ]; then
    SIZE=$(du -h carrocerias.db | cut -f1)
    echo "[OK] BD existe ($SIZE)"
else
    echo "[*] Inicializando BD..."
    python init_db.py
    if [ $? -ne 0 ]; then
        echo "[ERROR] No se pudo crear BD"
        exit 1
    fi
    echo "[OK] BD creada"
fi
echo ""

# Resumen
echo "============================================================"
echo "[OK] INSTALACION COMPLETADA"
echo "============================================================"
echo ""
echo "Para iniciar el servidor:"
echo "  ./run.sh     (o: chmod +x run.sh && ./run.sh)"
echo "  python run.py"
echo ""
echo "URL: http://localhost:8000"
echo ""
