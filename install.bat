@echo off
REM Script para instalacion completa en Windows
chcp 65001 >nul
cls

echo ============================================================
echo.
echo   INSTALADOR - SISTEMA DE CARROCERIAS v1.0
echo.
echo ============================================================
echo.

REM Verificar derechos de administrador
net session >nul 2>&1
if %errorLevel% neq 0 (
    echo [ADVERTENCIA] Se recomienda ejecutar como Administrador
    echo.
)

REM Verificar Python
python --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Python no esta instalado
    echo.
    echo Descarga Python 3.11+ desde:
    echo   https://www.python.org/downloads/
    echo.
    echo IMPORTANTE: Marca "Add Python to PATH" durante instalacion
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('python --version') do set PYTHON_VERSION=%%i
echo [OK] %PYTHON_VERSION% encontrado
echo.

REM Crear venv
echo [*] Creando entorno virtual...
if exist venv (
    echo [OK] Entorno virtual ya existe
) else (
    python -m venv venv
    if errorlevel 1 (
        echo [ERROR] No se pudo crear venv
        pause
        exit /b 1
    )
    echo [OK] Entorno virtual creado
)
echo.

REM Activar venv
call venv\Scripts\activate.bat

REM Upgrade pip
echo [*] Actualizando pip...
python -m pip install --upgrade pip -q
if errorlevel 1 (
    echo [ERROR] No se pudo actualizar pip
    pause
    exit /b 1
)
echo [OK] pip actualizado
echo.

REM Instalar dependencias
echo [*] Instalando dependencias...
pip install -r requirements.txt -q
if errorlevel 1 (
    echo [ERROR] No se pudieron instalar dependencias
    echo.
    echo Intenta ejecutar manualmente:
    echo   python -m pip install --upgrade pip
    echo   pip install -r requirements.txt
    pause
    exit /b 1
)
echo [OK] Dependencias instaladas
echo.

REM Inicializar BD
echo [*] Verificando base de datos...
if exist carrocerias.db (
    for %%A in (carrocerias.db) do set SIZE=%%~zA
    echo [OK] BD existe ^(!SIZE! bytes^)
) else (
    echo [*] Inicializando BD...
    python init_db.py
    if errorlevel 1 (
        echo [ERROR] No se pudo crear BD
        pause
        exit /b 1
    )
    echo [OK] BD creada
)
echo.

REM Resumen
echo ============================================================
echo [OK] INSTALACION COMPLETADA
echo ============================================================
echo.
echo Para iniciar el servidor:
echo   run.bat             (o haz doble clic)
echo   python run.py
echo.
echo URL: http://localhost:8000
echo.
pause
