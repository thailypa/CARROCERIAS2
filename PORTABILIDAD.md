# Ejecutar en Cualquier Dispositivo

## Requisito Principal: Python 3.8+

Asegúrate de tener Python instalado. Verifica:
```bash
python --version    # Windows
python3 --version   # macOS/Linux
```

---

## OPCIÓN 1: Script Universal Python (RECOMENDADO)

### Ventaja: Funciona igual en Windows, macOS, Linux

```bash
python run.py
```

**Con opciones personalizadas:**
```bash
python run.py --port 8080        # Usar puerto diferente
python run.py --help             # Ver todas las opciones
```

**Qué hace automáticamente:**
- ✓ Verifica Python 3.8+
- ✓ Crea entorno virtual si no existe
- ✓ Instala dependencias
- ✓ Verifica/crea base de datos
- ✓ Inicia servidor

---

## OPCIÓN 2: Scripts Específicos por SO

### Windows
Haz doble clic en `run.bat` O ejecuta:
```cmd
run.bat
```

### macOS / Linux
Abre terminal y ejecuta:
```bash
chmod +x run.sh     # (Solo la primera vez)
./run.sh
```

---

## Instalación de Python (Si No Lo Tienes)

### Windows
1. Ve a https://www.python.org/downloads/
2. Descarga Python 3.11+ para Windows
3. ⚠️ **IMPORTANTE:** Marca "Add Python to PATH" durante la instalación
4. Reinicia la computadora
5. Abre CMD y verifica: `python --version`

### macOS
```bash
# Con Homebrew (recomendado)
brew install python3

# O descarga desde https://www.python.org/downloads/
```

### Linux (Ubuntu/Debian)
```bash
sudo apt-get update
sudo apt-get install python3 python3-venv python3-pip
```

### Linux (Fedora/RHEL)
```bash
sudo dnf install python3 python3-venv python3-pip
```

---

## Acceso Después de Iniciar

**Interfaz Web:**
```
http://localhost:8000
```

**Documentación Interactiva (Swagger):**
```
http://localhost:8000/docs
```

**Acceso Remoto (desde otra PC en la red):**
```
http://{TU_IP}:8000

Ejemplo: http://192.168.1.100:8000
```

---

## Solucionar Problemas

### Error: "Python not found"
- ✓ Instala Python desde https://www.python.org/downloads/
- ✓ Asegúrate de marcar "Add Python to PATH"
- ✓ Reinicia la terminal/CMD
- ✓ Verifica: `python --version`

### Error: "No module named 'uvicorn'"
```bash
# Instala manualmente:
pip install -r requirements.txt
```

### Puerto 8000 ya está en uso
```bash
# Usa otro puerto:
python run.py --port 8080
```

### BD "no se puede abrir"
```bash
# Reinicializa:
python init_db.py
```

---

## Estructura para Portabilidad

```
carrocerias-system/
├── run.py                    ← Script universal (USAR ESTE)
├── run.bat                   ← Script Windows
├── run.sh                    ← Script macOS/Linux
├── requirements.txt          ← Dependencias Python
├── init_db.py                ← Inicializar BD
│
├── app/                      ← Backend (FastAPI)
│   ├── main.py
│   ├── database.py
│   ├── models/
│   ├── routers/
│   ├── schemas/
│   └── ...
│
├── static/                   ← Frontend (HTML/CSS/JS)
├── templates/                ← Plantillas
└── venv/                     ← Entorno virtual (se crea automáticamente)
```

---

## Compartir el Proyecto

### Opción 1: GitHub / Repositorio
```bash
git clone https://github.com/tu-usuario/carrocerias-system
cd carrocerias-system
python run.py
```

### Opción 2: ZIP
1. Comprime la carpeta `carrocerias-system/`
2. Envía el ZIP
3. El receptor extrae y ejecuta: `python run.py`

### Nota Importante
- ❌ No incluyas `venv/` en el ZIP (se recrea automáticamente)
- ❌ No incluyas `.git/` (si no es un repo)
- ✓ Incluye `requirements.txt`
- ✓ Incluye scripts `run.py`, `run.bat`, `run.sh`

---

## Deployment en Producción

Para producción (sin `--reload`, estable):

```bash
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

O crea `production.py`:
```python
#!/usr/bin/env python3
import subprocess
subprocess.run([
    'python', '-m', 'uvicorn',
    'app.main:app',
    '--host', '0.0.0.0',
    '--port', '8000',
    '--workers', '4'
])
```

---

## Variables de Entorno (.env)

Crea `.env` en la raíz (copia de `.env.example`):

```bash
cp .env.example .env
```

Luego edita `.env` con tus valores:
```
DEBUG=false
SECRET_KEY=tu-clave-super-secreta
DATABASE_URL=sqlite:///carrocerias.db
```

---

## Acceso desde Otra PC

**Si quieres acceder desde otra computadora en la red:**

1. Obtén la IP de tu PC:
   ```bash
   # Windows: ipconfig
   # macOS/Linux: ifconfig
   # Busca algo como 192.168.x.x
   ```

2. Accede desde otra PC:
   ```
   http://192.168.x.x:8000
   ```

**Nota:** Ambas PCs deben estar en la misma red WiFi.

---

## Checklista de Portabilidad

- [ ] Python 3.8+ instalado y en PATH
- [ ] Carpeta `carrocerias-system` copiada
- [ ] Ejecutar `python run.py`
- [ ] Abrir http://localhost:8000 en navegador
- [ ] Verificar que aparece la interfaz
- [ ] Prueba login con credenciales de prueba

---

## Soporte

Si tienes problemas:
1. Verifica Python: `python --version`
2. Verifica pip: `pip --version`
3. Lee los mensajes de error en consola
4. Revisa `README.md` para más info
