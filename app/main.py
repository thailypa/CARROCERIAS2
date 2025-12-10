from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse
import os

from app.database import engine, Base
from app.routers import (
    usuarios_router,
    cotizacion_router,
    maquinaria_router,
    mantenimiento_router,
    cronograma_router,
    proceso_router,
    costos_router,
    dashboard_router,
    costo_router
)

# Crear tablas
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Sistema de Carrocerías",
    description="API para gestionar cotizaciones, mantenimiento, cronogramas y procesos",
    version="1.0.0"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Archivos estáticos
app.mount("/static", StaticFiles(directory="app/static"), name="static")

# Templates
templates = Jinja2Templates(directory="app/templates")

# Registrar routers
app.include_router(usuarios_router.router)
app.include_router(cotizacion_router.router)
app.include_router(maquinaria_router.router)
app.include_router(mantenimiento_router.router)
app.include_router(cronograma_router.router)
app.include_router(proceso_router.router)
app.include_router(costos_router.router)
app.include_router(dashboard_router.router)
app.include_router(costo_router.router)

# Rutas raíz
@app.get("/", response_class=HTMLResponse)
def home(request: Request):
    return templates.TemplateResponse("index.html", {"request": request})

@app.get("/dashboard.html", response_class=HTMLResponse)
def dashboard(request: Request):
    return templates.TemplateResponse("dashboard.html", {"request": request})

@app.get("/cotizaciones.html", response_class=HTMLResponse)
def cotizaciones_page(request: Request):
    return templates.TemplateResponse("cotizaciones.html", {"request": request})

@app.get("/procesos.html", response_class=HTMLResponse)
def procesos_page(request: Request):
    return templates.TemplateResponse("procesos.html", {"request": request})

@app.get("/maquinas.html", response_class=HTMLResponse)
def maquinas_page(request: Request):
    return templates.TemplateResponse("maquinas.html", {"request": request})

@app.get("/mantenimiento.html", response_class=HTMLResponse)
def mantenimiento_page(request: Request):
    return templates.TemplateResponse("mantenimiento.html", {"request": request})

@app.get("/cronogramas.html", response_class=HTMLResponse)
def cronogramas_page(request: Request):
    return templates.TemplateResponse("cronogramas.html", {"request": request})

@app.get("/costos.html", response_class=HTMLResponse)
def costos_page(request: Request):
    return templates.TemplateResponse("costos.html", {"request": request})

@app.get("/usuarios.html", response_class=HTMLResponse)
def usuarios_page(request: Request):
    return templates.TemplateResponse("usuarios.html", {"request": request})

@app.get("/health")
def health_check():
    return {"status": "ok"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
