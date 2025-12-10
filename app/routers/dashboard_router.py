from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models.cotizacion import Cotizacion
from app.models.mantenimiento import Mantenimiento
from app.models.cronograma import Cronograma
from app.models.maquinaria import Maquinaria
from pydantic import BaseModel
from datetime import datetime
from typing import Dict, List
import plotly.graph_objects as go
import plotly.express as px
import json

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])

class DashboardData(BaseModel):
    total_cotizaciones: int
    cotizaciones_pendientes: int
    cotizaciones_completadas: int
    cotizaciones_rechazadas: int
    
    total_maquinaria: int
    maquinaria_activa: int
    
    mantenimientos_pendientes: int
    mantenimientos_completados: int
    
    cronogramas_activos: int
    cronogramas_completados: int
    
    ingresos_total: float
    ingresos_este_mes: float
    
    fecha_reporte: datetime

@router.get("/", response_model=DashboardData)
async def obtener_dashboard(db: Session = Depends(get_db)):
    # Cotizaciones
    total_cotizaciones = db.query(func.count(Cotizacion.id)).scalar()
    cotizaciones_pendientes = db.query(func.count(Cotizacion.id)).filter(Cotizacion.estado == "pendiente").scalar()
    cotizaciones_completadas = db.query(func.count(Cotizacion.id)).filter(Cotizacion.estado == "aprobada").scalar()
    cotizaciones_rechazadas = db.query(func.count(Cotizacion.id)).filter(Cotizacion.estado == "rechazada").scalar()
    
    # Maquinaria
    total_maquinaria = db.query(func.count(Maquinaria.id)).scalar()
    maquinaria_activa = db.query(func.count(Maquinaria.id)).filter(Maquinaria.activa == True).scalar()
    
    # Mantenimiento
    mantenimientos_pendientes = db.query(func.count(Mantenimiento.id)).filter(Mantenimiento.estado == "pendiente").scalar()
    mantenimientos_completados = db.query(func.count(Mantenimiento.id)).filter(Mantenimiento.estado == "completado").scalar()
    
    # Cronogramas
    cronogramas_activos = db.query(func.count(Cronograma.id)).filter(Cronograma.estado.in_(["pendiente", "en_progreso"])).scalar()
    cronogramas_completados = db.query(func.count(Cronograma.id)).filter(Cronograma.estado == "completado").scalar()
    
    # Ingresos
    ingresos_total = db.query(func.sum(Cotizacion.total)).filter(Cotizacion.estado == "aprobada").scalar() or 0
    
    from datetime import date
    hoy = date.today()
    primer_dia_mes = date(hoy.year, hoy.month, 1)
    
    ingresos_este_mes = db.query(func.sum(Cotizacion.total)).filter(
        Cotizacion.estado == "aprobada",
        Cotizacion.fecha_creacion >= primer_dia_mes
    ).scalar() or 0
    
    return DashboardData(
        total_cotizaciones=total_cotizaciones or 0,
        cotizaciones_pendientes=cotizaciones_pendientes or 0,
        cotizaciones_completadas=cotizaciones_completadas or 0,
        cotizaciones_rechazadas=cotizaciones_rechazadas or 0,
        total_maquinaria=total_maquinaria or 0,
        maquinaria_activa=maquinaria_activa or 0,
        mantenimientos_pendientes=mantenimientos_pendientes or 0,
        mantenimientos_completados=mantenimientos_completados or 0,
        cronogramas_activos=cronogramas_activos or 0,
        cronogramas_completados=cronogramas_completados or 0,
        ingresos_total=float(ingresos_total),
        ingresos_este_mes=float(ingresos_este_mes),
        fecha_reporte=datetime.now()
    )

@router.get("/costos-mantenimiento-maquinas")
async def obtener_costos_mantenimiento_maquinas(db: Session = Depends(get_db)):
    """Retorna los costos totales de mantenimiento agrupados por máquina"""
    
    # Obtener todos los mantenimientos con sus máquinas asociadas
    mantenimientos = db.query(Mantenimiento, Maquinaria).join(
        Maquinaria, Mantenimiento.maquinaria_id == Maquinaria.id
    ).all()
    
    # Agrupar costos por máquina
    costos_por_maquina: Dict[str, float] = {}
    
    for mantenimiento, maquina in mantenimientos:
        nombre_maquina = maquina.nombre
        costo = mantenimiento.costo_total or 0
        
        if nombre_maquina in costos_por_maquina:
            costos_por_maquina[nombre_maquina] += costo
        else:
            costos_por_maquina[nombre_maquina] = costo
    
    # Ordenar por costo descendente
    costos_ordenados = dict(sorted(costos_por_maquina.items(), key=lambda x: x[1], reverse=True))
    
    return costos_ordenados

@router.get("/estado-cotizaciones-datos")
async def estado_cotizaciones_datos(db: Session = Depends(get_db)):
    """
    Retorna datos simples del estado de las cotizaciones para Chart.js
    """
    
    # Contar cotizaciones por estado
    estados = ["pendiente", "aprobada", "rechazada", "parcial", "cancelada"]
    datos_estados = {}
    
    for estado in estados:
        count = db.query(func.count(Cotizacion.id)).filter(Cotizacion.estado == estado).scalar() or 0
        datos_estados[estado] = count
    
    return {
        "estados": list(datos_estados.keys()),
        "cantidades": list(datos_estados.values()),
        "total": sum(datos_estados.values()),
        "desglose": datos_estados
    }

@router.get("/grafico-estado-cotizaciones-simple")
async def grafico_estado_cotizaciones_simple(tipo: str = "pie", db: Session = Depends(get_db)):
    """
    Retorna un gráfico simple del estado de cotizaciones.
    Parámetros:
    - tipo: "pie" para gráfico de pastel, "bar" para gráfico de barras
    """
    
    # Contar cotizaciones por estado
    estados = ["pendiente", "aprobada", "rechazada", "parcial", "cancelada"]
    datos_estados = {}
    
    for estado in estados:
        count = db.query(func.count(Cotizacion.id)).filter(Cotizacion.estado == estado).scalar() or 0
        datos_estados[estado] = count
    
    # Filtrar solo estados con al menos 1 cotización
    estados_activos = {k: v for k, v in datos_estados.items() if v > 0}
    
    if not estados_activos:
        estados_activos = {"Sin datos": 0}
    
    if tipo.lower() == "pie":
        fig = go.Figure(data=[go.Pie(
            labels=list(estados_activos.keys()),
            values=list(estados_activos.values()),
            hoverinfo="label+value+percent",
            textinfo="label+percent"
        )])
        fig.update_layout(title="Estado de Cotizaciones")
    else:  # bar chart
        fig = go.Figure(data=[go.Bar(
            x=list(estados_activos.keys()),
            y=list(estados_activos.values()),
            text=list(estados_activos.values()),
            textposition="auto"
        )])
        fig.update_layout(
            title="Estado de Cotizaciones",
            xaxis_title="Estado",
            yaxis_title="Cantidad"
        )
    
    return json.loads(fig.to_json())
