from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.proceso import ProcesoProductivo
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

router = APIRouter(prefix="/api/procesos", tags=["Procesos Productivos"])

class ProcesoCreate(BaseModel):
    nombre: str
    descripcion: Optional[str] = None
    orden: int
    tipo: str
    tiempo_estimado_horas: Optional[float] = None
    maquinaria_requerida: Optional[str] = None
    personal_requerido: Optional[int] = None
    materiales_utilizados: Optional[str] = None
    criterios_aceptacion: Optional[str] = None
    frecuencia_inspeccion: Optional[str] = None

class ProcesoResponse(BaseModel):
    id: int
    nombre: str
    descripcion: Optional[str]
    orden: int
    tipo: str
    tiempo_estimado_horas: float
    maquinaria_requerida: Optional[str]
    personal_requerido: int
    materiales_utilizados: Optional[str]
    criterios_aceptacion: Optional[str]
    frecuencia_inspeccion: Optional[str]
    activo: int
    fecha_creacion: Optional[datetime] = None
    fecha_actualizacion: Optional[datetime] = None

    class Config:
        from_attributes = True

@router.post("/", response_model=ProcesoResponse)
async def crear_proceso(proceso: ProcesoCreate, db: Session = Depends(get_db)):
    try:
        db_proceso = ProcesoProductivo(**proceso.dict())
        db.add(db_proceso)
        db.commit()
        db.refresh(db_proceso)
        return db_proceso
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/", response_model=list[ProcesoResponse])
async def listar_procesos(db: Session = Depends(get_db)):
    procesos = db.query(ProcesoProductivo).filter(ProcesoProductivo.activo == 1).order_by(ProcesoProductivo.orden).all()
    return procesos

@router.get("/{proceso_id}", response_model=ProcesoResponse)
async def obtener_proceso(proceso_id: int, db: Session = Depends(get_db)):
    proceso = db.query(ProcesoProductivo).filter(ProcesoProductivo.id == proceso_id).first()
    if not proceso:
        raise HTTPException(status_code=404, detail="Proceso no encontrado")
    return proceso

@router.put("/{proceso_id}", response_model=ProcesoResponse)
async def actualizar_proceso(proceso_id: int, datos: ProcesoCreate, db: Session = Depends(get_db)):
    proceso = db.query(ProcesoProductivo).filter(ProcesoProductivo.id == proceso_id).first()
    if not proceso:
        raise HTTPException(status_code=404, detail="Proceso no encontrado")
    
    for key, value in datos.dict(exclude_unset=True).items():
        setattr(proceso, key, value)
    
    proceso.fecha_actualizacion = datetime.now()
    db.commit()
    db.refresh(proceso)
    return proceso

@router.delete("/{proceso_id}")
async def eliminar_proceso(proceso_id: int, db: Session = Depends(get_db)):
    proceso = db.query(ProcesoProductivo).filter(ProcesoProductivo.id == proceso_id).first()
    if not proceso:
        raise HTTPException(status_code=404, detail="Proceso no encontrado")
    
    proceso.activo = 0
    db.commit()
    return {"detail": "Proceso desactivado"}
