# Guía de Configuración - Sistema de Carrocerías

## Paso 1: Requisitos Previos

### Windows
- Python 3.8 o superior: https://www.python.org/downloads/
- Git (opcional): https://git-scm.com/

### macOS
```bash
brew install python@3.11
```

### Linux
```bash
sudo apt-get install python3.11 python3.11-venv
```

## Paso 2: Instalación Rápida

### Windows
1. Abrir PowerShell como administrador
2. Navegar a la carpeta del proyecto:
   ```powershell
   cd "C:\Users\perez\OneDrive\Escritorio\CARROCERIA2\carrocerias-system"
   ```
3. Ejecutar:
   ```powershell
   .\run.bat
   ```

### macOS / Linux
1. Abrir terminal
2. Navegar a la carpeta del proyecto:
   ```bash
   cd ~/Desktop/CARROCERIA2/carrocerias-system
   ```
3. Ejecutar:
   ```bash
   chmod +x run.sh
   ./run.sh
   ```

## Paso 3: Verificación de Instalación

1. Abrir navegador: `http://localhost:8000`
2. Debería ver el mensaje: `{"mensaje": "Bienvenido al Sistema de Carrocerías", "version": "1.0.0"}`

## Paso 4: Documentación API

Para ver todos los endpoints disponibles:
```
http://localhost:8000/docs
```

Esto abre la documentación interactiva de FastAPI (Swagger).

## Configuración Manual (Sin script)

### 1. Crear entorno virtual
```bash
# Windows
python -m venv venv
venv\Scripts\activate.bat

# macOS / Linux
python3 -m venv venv
source venv/bin/activate
```

### 2. Instalar dependencias
```bash
pip install -r requirements.txt
```

### 3. Configurar variables de entorno
```bash
# Copiar archivo de ejemplo
cp .env.example .env

# Editar .env con tus valores (opcional, tiene valores por defecto)
```

### 4. Iniciar servidor
```bash
python -m uvicorn app.main:app --reload
```

## Estructura de Carpetas Explicada

```
carrocerias-system/
├── app/                          # Backend
│   ├── core/                     # Configuración y seguridad
│   │   ├── config.py             # Variables de configuración
│   │   └── security.py           # JWT, contraseñas, autenticación
│   │
│   ├── models/                   # Modelos de base de datos (ORM)
│   │   ├── usuario.py            # Tabla usuarios
│   │   ├── cotizacion.py         # Tabla cotizaciones
│   │   ├── maquinaria.py         # Tabla máquinas
│   │   ├── mantenimiento.py      # Tabla mantenimientos
│   │   ├── cronograma.py         # Tabla cronogramas
│   │   ├── proceso.py            # Tabla procesos productivos
│   │   └── costos.py             # Tabla costos
│   │
│   ├── routers/                  # Endpoints de la API
│   │   ├── usuarios_router.py    # CRUD usuarios
│   │   ├── cotizacion_router.py  # CRUD cotizaciones
│   │   ├── maquinaria_router.py  # CRUD máquinas
│   │   ├── mantenimiento_router.py
│   │   ├── cronograma_router.py
│   │   ├── proceso_router.py
│   │   ├── costos_router.py
│   │   └── dashboard_router.py   # Estadísticas
│   │
│   ├── schemas/                  # Validación de datos (Pydantic)
│   │   ├── usuario_schema.py     # Esquema usuarios
│   │   └── cotizacion_schema.py  # Esquema cotizaciones
│   │
│   ├── services/                 # Lógica de negocio compleja
│   ├── utils/                    # Funciones auxiliares
│   ├── database.py               # Conexión a BD
│   └── main.py                   # Punto de entrada (app principal)
│
├── static/                       # Archivos del cliente
│   ├── css/                      # Estilos
│   │   ├── styles.css            # Estilos principales
│   │   ├── dashboard.css         # Estilos del dashboard
│   │   └── responsive.css        # Diseño responsivo
│   │
│   └── js/                       # JavaScript
│       ├── spa-router.js         # Enrutador del lado del cliente
│       ├── dashboard.js          # Lógica dashboard
│       ├── cotizador.js          # Lógica cotizaciones
│       ├── mantenimiento.js      # Lógica mantenimiento
│       ├── cronograma.js         # Lógica cronograma
│       ├── maquinaria.js         # Lógica máquinas
│       └── proceso.js            # Lógica procesos
│
├── templates/                    # HTML
│   └── index.html                # Página principal (SPA)
│
├── tests/                        # Tests unitarios e integración
├── docs/                         # Documentación del proyecto
│
├── requirements.txt              # Dependencias Python
├── .env.example                  # Variables de entorno (ejemplo)
├── README.md                     # Documentación principal
├── SETUP.md                      # Este archivo
├── run.bat                       # Script para Windows
└── run.sh                        # Script para macOS/Linux
```

## Base de Datos

Por defecto usa SQLite (archivo `carrocerias.db`). Para cambiar a PostgreSQL:

### 1. Instalar PostgreSQL
- Windows: https://www.postgresql.org/download/windows/
- macOS: `brew install postgresql`
- Linux: `sudo apt-get install postgresql`

### 2. Crear base de datos
```bash
createdb carrocerias
```

### 3. Actualizar .env
```
DATABASE_URL=postgresql://usuario:contraseña@localhost/carrocerias
```

### 4. Instalar driver PostgreSQL
```bash
pip install psycopg2-binary
```

## Problemas Comunes

### Error: "python: command not found" (macOS/Linux)
Use `python3` en lugar de `python`

### Error: "pip: command not found"
```bash
python -m pip install -r requirements.txt
```

### Error de puerto 8000 en uso
Cambiar puerto en run.bat/run.sh:
```bash
python -m uvicorn app.main:app --reload --port 8001
```

### Error de permisos en Linux/macOS
```bash
chmod +x run.sh
```

## Próximos Pasos

1. **Explorar API**: http://localhost:8000/docs
2. **Crear usuario**: POST a `/api/usuarios/registro`
3. **Crear cotización**: POST a `/api/cotizaciones/`
4. **Ver dashboard**: GET a `/api/dashboard/`

## Soporte

Para problemas:
1. Revisar logs en consola
2. Consultar README.md
3. Revisar documentación de FastAPI: https://fastapi.tiangolo.com/

## Desarrollo

Para agregar nuevas funcionalidades:

1. **Nuevo modelo**: 
   - Crear archivo en `app/models/`
   - Heredar de `Base`
   - Definir columnas

2. **Nuevo endpoint**:
   - Crear archivo en `app/routers/`
   - Crear funciones con decoradores `@router.get()`, `@router.post()`, etc.
   - Importar en `app/main.py`

3. **Nueva página**:
   - Crear HTML en `templates/`
   - Crear JS en `static/js/`
   - Registrar ruta en `spa-router.js`

## Seguridad en Producción

Antes de desplegar:

1. Cambiar `SECRET_KEY` en `.env`
2. Cambiar `DEBUG=False`
3. Usar PostgreSQL en lugar de SQLite
4. Configurar CORS correctamente
5. Usar HTTPS
6. Cambiar contraseñas por defecto

## Licencia

MIT License - Ver LICENSE.md

---

¡Sistema listo para usar y desarrollar!
