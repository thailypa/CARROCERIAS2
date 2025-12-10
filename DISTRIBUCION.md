# Cómo Distribuir el Proyecto a Otros Dispositivos

## Opción 1: Enviar por ZIP (Lo Más Simple)

### Preparar el ZIP
1. Haz clic derecho en la carpeta `carrocerias-system`
2. → Enviar a → Carpeta comprimida
3. O usa: `7-Zip`, `WinRAR`, `macOS Archive Utility`

### Qué INCLUIR ✓
- `app/` - Backend completo
- `static/` - Frontend (CSS, JS)
- `templates/` - HTML
- `run.py` - Script universal
- `run.bat`, `run.sh` - Scripts específicos
- `install.bat`, `install.sh` - Instaladores
- `requirements.txt` - Dependencias
- `.env.example` - Configuración
- `*.md` - Documentación
- `carrocerias.db` - BD con datos
- `backup_datos*.json` - Respaldos

### Qué EXCLUIR ❌
- `venv/` - Se recrea automáticamente
- `__pycache__/` - Caché, se recrea
- `.git/` - Si no es repo
- `*.pyc` - Archivos compilados

### Tamaño del ZIP
- ~15 MB sin `venv/`
- Fácil de enviar por email/USB

### Instrucciones para el Receptor

```
1. Extrae el ZIP
2. Abre terminal en la carpeta
3. Ejecuta: python run.py
4. Abre: http://localhost:8000
```

---

## Opción 2: GitHub/GitLab

### Crear Repositorio
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/usuario/carrocerias-system
git push -u origin main
```

### Para Clonar
```bash
git clone https://github.com/usuario/carrocerias-system
cd carrocerias-system
python run.py
```

### Ventajas
- ✓ Control de versiones
- ✓ Fácil actualización
- ✓ Colaboración en equipo
- ✓ Respaldo en la nube

### .gitignore ya configurado
```
venv/
__pycache__/
*.pyc
.env
.env.local
*.db
*.log
```

---

## Opción 3: Instalador Automático (.exe - SOLO WINDOWS)

Para crear instalador profesional:

```bash
pip install pyinstaller

pyinstaller --onefile --windowed --icon=icon.ico run.py
```

Genera: `dist/run.exe`

---

## Opción 4: Docker (Avanzado)

Crear `Dockerfile`:
```dockerfile
FROM python:3.11-slim
WORKDIR /app
COPY . .
RUN pip install -r requirements.txt
CMD ["python", "run.py"]
```

Construir y ejecutar:
```bash
docker build -t carrocerias .
docker run -p 8000:8000 carrocerias
```

---

## Opción 5: Servidor en la Nube

### Heroku
```bash
pip install heroku
heroku create tu-app-carrocerias
git push heroku main
```

### AWS/Azure/DigitalOcean
1. Crear instancia Linux
2. Instalar Python 3.8+
3. Clonar proyecto
4. Ejecutar `python run.py`

---

## Checklist de Distribución

### Antes de Distribuir
- [ ] Verificar que todo funciona: `python run.py`
- [ ] Probar en otro equipo/VM
- [ ] Incluir documentación actualizada
- [ ] Verificar tamaño del ZIP
- [ ] Hacer backup de datos

### Instrucciones para el Receptor
- [ ] Incluir `INICIO_RAPIDO.md`
- [ ] Incluir `PORTABILIDAD.md`
- [ ] Verificar Python instalado
- [ ] Ejecutar: `python run.py`

### Después de Distribuir
- [ ] Recibir feedback de funcionamiento
- [ ] Arreglar problemas reportados
- [ ] Actualizar versión si es necesario
- [ ] Mantener backup de cambios

---

## Tabla Comparativa

| Método | Facilidad | Tamaño | Mantenimiento | Ideal Para |
|--------|-----------|--------|---------------|-----------|
| ZIP | ⭐⭐⭐⭐⭐ | 15 MB | Manual | Entrega única |
| GitHub | ⭐⭐⭐⭐ | 15 MB | Automático | Equipo/actualizaciones |
| Docker | ⭐⭐ | 300 MB | Automático | Servidores |
| Heroku | ⭐⭐⭐ | - | Automático | Demostración |
| USB/Pendrive | ⭐⭐⭐⭐⭐ | 15 MB | Manual | Entrega física |

---

## Ejemplo: Enviar por Email

```
Asunto: Sistema de Carrocerías v1.0

Adjunto: carrocerias-system.zip

Instrucciones:
1. Extrae carrocerias-system.zip
2. Abre terminal/CMD en esa carpeta
3. Ejecuta: python run.py
4. Abre navegador: http://localhost:8000

Requisito: Python 3.8+ instalado
Descarga desde: https://www.python.org/downloads/

Documentación: Lee INICIO_RAPIDO.md incluido
```

---

## Solución de Problemas en Otros Equipos

### "Python not found"
```bash
# Instala Python desde https://www.python.org/downloads/
# Asegúrate de marcar "Add Python to PATH"
```

### "Port 8000 already in use"
```bash
# Usa otro puerto:
python run.py --port 8080
```

### "Module not found"
```bash
# Reinstala dependencias:
pip install -r requirements.txt
```

### "Database locked"
```bash
# Borra la BD y crea nueva:
del carrocerias.db
python init_db.py
```

---

## Mejor Práctica: Sistema de Versionado

Mantén versiones:
```
v1.0.0/
  ├── carrocerias-system-v1.0.0.zip
  ├── CAMBIOS.md
  └── README.md

v1.1.0/
  ├── carrocerias-system-v1.1.0.zip
  └── ...
```

En `CAMBIOS.md`:
```markdown
# v1.1.0 - Cambios

## Nuevas Características
- Feature X
- Feature Y

## Bugs Arreglados
- Bug A
- Bug B

## Instalación
1. Extrae el ZIP
2. python run.py
```

---

**Elegir el método más conveniente según tus necesidades.**
