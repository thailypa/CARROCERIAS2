@echo off
chcp 65001 >nul
cls

echo ============================================================
echo.
echo   SISTEMA DE GESTION DE CARROCERIAS v1.0
echo.
echo ============================================================
echo.

REM Verificar Python
python --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Python no esta instalado o no esta en PATH
    echo.
    echo Descargalo desde: https://www.python.org/downloads/
    echo Asegurate de marcar "Add Python to PATH" durante la instalacion
    pause
    exit /b 1
)

REM Verificar si existe venv
if not exist venv (
    echo [*] Creando entorno virtual...
    python -m venv venv
    if errorlevel 1 (
        echo [ERROR] No se pudo crear el entorno virtual
        pause
        exit /b 1
    )
    echo [OK] Entorno virtual creado
    echo.
)

REM Activar venv
echo [*] Activando entorno virtual...
call venv\Scripts\activate.bat

REM Instalar/actualizar dependencias
echo [*] Instalando/actualizando dependencias...
pip install -r requirements.txt -q
if errorlevel 1 (
    echo [ERROR] No se pudieron instalar las dependencias
    pause
    exit /b 1
)
echo [OK] Dependencias instaladas
echo.

REM Iniciar servidor
echo ============================================================
echo [*] Iniciando servidor FastAPI en puerto 8000
echo ============================================================
echo.
echo Acceder a: http://localhost:8000
echo Documentacion: http://localhost:8000/docs
echo.
echo Presiona CTRL+C para detener el servidor
echo.

python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

pause
