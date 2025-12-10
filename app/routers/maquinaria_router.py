from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.maquinaria import Maquinaria
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

router = APIRouter(prefix="/api/maquinaria", tags=["Maquinaria"])

class MaquinariaCreate(BaseModel):
    nombre: str
    codigo: str
    descripcion: Optional[str] = None
    tipo: str
    modelo: Optional[str] = None
    marca: Optional[str] = None
    potencia: Optional[str] = None
    capacidad: Optional[str] = None
    costo_adquisicion: Optional[float] = None
    costo_mantenimiento_mensual: Optional[float] = None
    costo_operacion_hora: Optional[float] = None

class MaquinariaResponse(BaseModel):
    id: int
    nombre: str
    codigo: str
    descripcion: Optional[str]
    tipo: str
    modelo: Optional[str]
    marca: Optional[str]
    potencia: Optional[str]
    capacidad: Optional[str]
    costo_adquisicion: float
    costo_mantenimiento_mensual: float
    costo_operacion_hora: float
    activa: bool
    fecha_creacion: datetime

    class Config:
        from_attributes = True

@router.post("/", response_model=MaquinariaResponse)
async def crear_maquinaria(maquina: MaquinariaCreate, db: Session = Depends(get_db)):
    db_maquina = Maquinaria(**maquina.dict())
    db.add(db_maquina)
    db.commit()
    db.refresh(db_maquina)
    return db_maquina

@router.get("/", response_model=list[MaquinariaResponse])
async def listar_maquinaria(db: Session = Depends(get_db)):
    maquinas = db.query(Maquinaria).filter(Maquinaria.activa == True).all()
    return maquinas

@router.get("/{maquina_id}", response_model=MaquinariaResponse)
async def obtener_maquinaria(maquina_id: int, db: Session = Depends(get_db)):
    maquina = db.query(Maquinaria).filter(Maquinaria.id == maquina_id).first()
    if not maquina:
        raise HTTPException(status_code=404, detail="Maquinaria no encontrada")
    return maquina

@router.put("/{maquina_id}", response_model=MaquinariaResponse)
async def actualizar_maquinaria(maquina_id: int, datos: MaquinariaCreate, db: Session = Depends(get_db)):
    maquina = db.query(Maquinaria).filter(Maquinaria.id == maquina_id).first()
    if not maquina:
        raise HTTPException(status_code=404, detail="Maquinaria no encontrada")
    
    for key, value in datos.dict(exclude_unset=True).items():
        setattr(maquina, key, value)
    
    maquina.fecha_actualizacion = datetime.now()
    db.commit()
    db.refresh(maquina)
    return maquina

@router.delete("/{maquina_id}")
async def eliminar_maquinaria(maquina_id: int, db: Session = Depends(get_db)):
    maquina = db.query(Maquinaria).filter(Maquinaria.id == maquina_id).first()
    if not maquina:
        raise HTTPException(status_code=404, detail="Maquinaria no encontrada")
    
    maquina.activa = False
    db.commit()
    return {"detail": "Maquinaria desactivada"}
