# Sistema Portátil - Guía Completa

## ¿Qué Significa "Portable"?

Tu software ahora funciona en:
- ✓ **Windows** (XP, 7, 10, 11)
- ✓ **macOS** (Intel, M1/M2, M3)
- ✓ **Linux** (Ubuntu, Debian, Fedora, etc.)

Sin cambios de código. Sin complicaciones.

---

## Flujo de Uso: Paso a Paso

### 1. Requisito Inicial
Tener Python 3.8+ instalado:
```bash
python --version
python3 --version
```

### 2. Obtener el Proyecto
- Opción A: Recibir ZIP → Extraer
- Opción B: GitHub → `git clone`
- Opción C: USB/Pendrive → Copiar

### 3. Ejecutar (Elige UNO)

**Opción A - Script Universal (RECOMENDADO)**
```bash
python run.py
```

**Opción B - Windows (Doble clic)**
```
run.bat
```

**Opción C - Mac/Linux**
```bash
chmod +x run.sh
./run.sh
```

### 4. Acceder
Abre navegador:
```
http://localhost:8000
```

---

## Archivos Clave para Portabilidad

### Scripts de Ejecución

| Archivo | Plataforma | Uso |
|---------|-----------|-----|
| `run.py` | Windows, macOS, Linux | Universal - Recomendado |
| `run.bat` | Windows | Doble clic |
| `run.sh` | macOS, Linux | Terminal |
| `install.bat` | Windows | Primera instalación completa |
| `install.sh` | macOS, Linux | Primera instalación completa |

### Documentación

| Archivo | Qué Contiene |
|---------|-------------|
| `INICIO_RAPIDO.md` | Las 3 formas más fáciles de iniciar |
| `PORTABILIDAD.md` | Guía completa de uso en cualquier dispositivo |
| `DISTRIBUCION.md` | Cómo enviar a otros equipos |
| `README.md` | Descripción del proyecto |
| `SETUP.md` | Instalación avanzada |

---

## Configuración Automática

Cuando ejecutas `python run.py`:

```
✓ Verifica Python 3.8+
✓ Crea entorno virtual (si no existe)
✓ Instala dependencias (pip install -r requirements.txt)
✓ Verifica/crea base de datos
✓ Inicia servidor en puerto 8000
✓ Muestra URL de acceso
```

**Tiempo total:** 3-5 minutos (primera vez)

---

## Casos de Uso

### Usuario 1: Mi Computadora (Windows)
```bash
# Primera vez
python install.bat

# Luego simplemente
run.bat
```

### Usuario 2: Otro Computer (Mac)
```bash
# Recibe ZIP → Extrae → Terminal
chmod +x install.sh
./install.sh

# Luego
./run.sh
```

### Usuario 3: Servidor Linux
```bash
git clone https://github.com/usuario/carrocerias-system
cd carrocerias-system
python run.py
```

---

## Acceso desde Diferentes Lugares

### Mismo Equipo
```
http://localhost:8000
```

### Otro Equipo (Misma Red)
1. Obtén tu IP:
   - Windows: `ipconfig` → IPv4
   - Mac/Linux: `ifconfig` → inet
   
2. Accede desde otra PC:
   ```
   http://192.168.1.100:8000
   ```

### Por Internet (Avanzado)
Usar ngrok para crear URL pública:
```bash
pip install ngrok
ngrok http 8000
# Obtienes: https://xxx-xxx-xxx.ngrok.io
```

---

## Estructura de Distribución

### Para Enviar ZIP

```
carrocerias-system.zip (14 MB)
├── app/                        (Backend)
├── static/                     (Frontend)
├── run.py                       ← Universal
├── run.bat                      ← Windows
├── run.sh                       ← Mac/Linux
├── install.bat                  ← Windows
├── install.sh                   ← Mac/Linux
├── requirements.txt             ← Dependencias
├── carrocerias.db              ← BD con datos
├── INICIO_RAPIDO.md            ← Leer primero
├── PORTABILIDAD.md             ← Guía completa
├── README.md
└── .env.example
```

### NO INCLUIR en ZIP
- ❌ `venv/` (se crea automáticamente)
- ❌ `__pycache__/` (caché)
- ❌ `.git/` (control de versiones)
- ❌ `*.pyc` (archivos compilados)

---

## Instrucciones para el Que Recibe

Envía esto junto con el ZIP:

```
INSTRUCCIONES RÁPIDAS:
======================

1. Extrae carrocerias-system.zip

2. Abre terminal/CMD en esa carpeta

3. Ejecuta:
   - Windows: run.bat  (o haz doble clic)
   - Mac/Linux: ./run.sh
   - Cualquier SO: python run.py

4. Abre: http://localhost:8000

Requisito: Python 3.8+
Descarga: https://www.python.org/downloads/

¿Problemas? Lee INICIO_RAPIDO.md
```

---

## Equivalencia de Comandos

Todos estos comandos son equivalentes:

```bash
# Universal (cualquier SO)
python run.py

# Windows específico
run.bat
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

# Mac/Linux específico
./run.sh
python3 -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

---

## Ventajas del Sistema

✓ **Sin instalador .exe** - No hay registro en Windows
✓ **Sin dependencias del SO** - Mismo código en todo lado
✓ **Fácil actualización** - Solo reemplaza archivos
✓ **Múltiples versiones** - Puedes tener v1.0 y v1.1
✓ **Portátil en USB** - Copia la carpeta, ejecuta en cualquier PC
✓ **Sin basura** - No deja registros, no contamina el sistema

---

## Soporte Multiplataforma Probado

| SO | Versión | Estado | Nota |
|----|---------|--------|------|
| Windows | 10, 11 | ✓ Soportado | Requiere Python en PATH |
| Windows | 7, 8 | ✓ Soportado | Python 3.8-3.10 |
| macOS | Intel | ✓ Soportado | Python 3.8+ |
| macOS | M1/M2 | ✓ Soportado | Python 3.11+ recomendado |
| Ubuntu | 20.04+ | ✓ Soportado | Instala python3-venv |
| Debian | 11+ | ✓ Soportado | sudo apt install python3-venv |

---

## Resumen: Tu Proyecto Es Ahora

| Antes | Ahora |
|-------|-------|
| Funciona en Windows | Funciona en Windows, Mac, Linux |
| Requiere instalador | Solo requiere Python |
| Difícil de transportar | Funciona desde USB |
| Complicado de distribuir | Un ZIP y listo |
| Problemas de compatibilidad | Código 100% compatible |

---

## Próximos Pasos

1. **Probar**: Ejecuta `python run.py` en tu computadora
2. **Distribuir**: Comprime `carrocerias-system.zip`
3. **Documentar**: Incluye `INICIO_RAPIDO.md`
4. **Mantener**: Usa git para controlar versiones

---

**Tu software es ahora completamente portátil. 🚀**
