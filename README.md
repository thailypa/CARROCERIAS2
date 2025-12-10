# Sistema de Gestión de Carrocerías

Un software profesional para la gestión integral de producción de carrocerías, cotizaciones, mantenimiento de máquinas, cronogramas y análisis de costos.

## Características

- 📊 **Dashboard** - Panel de control con estadísticas en tiempo real
- 💰 **Cotizaciones** - Gestión completa de cotizaciones de clientes
- 🔧 **Mantenimiento** - Control de mantenimiento preventivo y correctivo
- 📅 **Cronogramas** - Seguimiento de proyectos por fases
- 🏭 **Máquinas** - Inventario y control de maquinaria
- ⚙️ **Procesos** - Definición de procesos productivos
- 💵 **Costos** - Análisis y control de costos
- 👥 **Usuarios** - Gestión de usuarios y permisos

## Requisitos

- Python 3.8+
- pip (gestor de paquetes Python)

## Instalación Rápida

### Opción 1: Script Universal (RECOMENDADO) ⭐
Funciona en Windows, macOS y Linux:

```bash
python run.py
```

### Opción 2: Script Específico por SO
**Windows:**
```bash
run.bat
```

**macOS/Linux:**
```bash
chmod +x run.sh
./run.sh
```

### Opción 3: Instalación Manual Completa
```bash
# 1. Crear entorno virtual
python -m venv venv
source venv/bin/activate  # En Windows: venv\Scripts\activate

# 2. Instalar dependencias
pip install -r requirements.txt

# 3. Iniciar servidor
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**El servidor estará disponible en:** `http://localhost:8000`

### Primer Inicio
```bash
# Primera vez (opcional):
python install.bat    # Windows
./install.sh          # macOS/Linux

# Luego simplemente:
python run.py
```

## Estructura del Proyecto

```
carrocerias-system/
├── app/
│   ├── core/              # Configuración y seguridad
│   ├── models/            # Modelos de base de datos
│   ├── routers/           # Rutas de la API
│   ├── schemas/           # Esquemas Pydantic
│   ├── services/          # Lógica de negocio
│   ├── utils/             # Funciones auxiliares
│   └── main.py            # Punto de entrada
├── static/                # Archivos estáticos (CSS, JS)
├── templates/             # Plantillas HTML
└── requirements.txt       # Dependencias Python
```

## API Endpoints

### Usuarios
- `POST /api/usuarios/registro` - Registrar nuevo usuario
- `POST /api/usuarios/login` - Iniciar sesión
- `GET /api/usuarios/` - Listar usuarios
- `GET /api/usuarios/{id}` - Obtener usuario

### Cotizaciones
- `GET /api/cotizaciones/` - Listar cotizaciones
- `POST /api/cotizaciones/` - Crear cotización
- `GET /api/cotizaciones/{id}` - Obtener cotización
- `PUT /api/cotizaciones/{id}` - Actualizar cotización
- `DELETE /api/cotizaciones/{id}` - Eliminar cotización

### Maquinaria
- `GET /api/maquinaria/` - Listar máquinas
- `POST /api/maquinaria/` - Crear máquina
- `GET /api/maquinaria/{id}` - Obtener máquina
- `PUT /api/maquinaria/{id}` - Actualizar máquina
- `DELETE /api/maquinaria/{id}` - Desactivar máquina

### Mantenimiento
- `GET /api/mantenimiento/` - Listar mantenimientos
- `POST /api/mantenimiento/` - Crear mantenimiento
- `GET /api/mantenimiento/{id}` - Obtener mantenimiento
- `PUT /api/mantenimiento/{id}` - Actualizar mantenimiento
- `DELETE /api/mantenimiento/{id}` - Eliminar mantenimiento

### Cronogramas
- `GET /api/cronogramas/` - Listar cronogramas
- `POST /api/cronogramas/` - Crear cronograma
- `GET /api/cronogramas/{id}` - Obtener cronograma
- `PUT /api/cronogramas/{id}` - Actualizar cronograma
- `DELETE /api/cronogramas/{id}` - Eliminar cronograma

### Procesos
- `GET /api/procesos/` - Listar procesos
- `POST /api/procesos/` - Crear proceso
- `GET /api/procesos/{id}` - Obtener proceso
- `PUT /api/procesos/{id}` - Actualizar proceso
- `DELETE /api/procesos/{id}` - Desactivar proceso

### Costos
- `GET /api/costos/` - Listar costos
- `POST /api/costos/` - Crear costo
- `GET /api/costos/{id}` - Obtener costo
- `PUT /api/costos/{id}` - Actualizar costo
- `DELETE /api/costos/{id}` - Eliminar costo

### Dashboard
- `GET /api/dashboard/` - Obtener datos del dashboard

## Tecnologías Utilizadas

- **Backend**: FastAPI, SQLAlchemy, Pydantic
- **Base de Datos**: SQLite (configurable a PostgreSQL)
- **Autenticación**: JWT
- **Frontend**: HTML5, CSS3, JavaScript Vanilla
- **Seguridad**: Bcrypt, CORS

## Desarrollo

Para agregar nuevos módulos:

1. Crear modelo en `app/models/`
2. Crear schema en `app/schemas/`
3. Crear router en `app/routers/`
4. Registrar router en `app/main.py`
5. Actualizar frontend según sea necesario

## Licencia

Este proyecto está bajo licencia MIT.

## Soporte

Para preguntas o problemas, contactar al equipo de desarrollo.
