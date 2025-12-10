from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.mantenimiento import Mantenimiento
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

router = APIRouter(prefix="/api/mantenimiento", tags=["Mantenimiento"])

class MantenimientoCreate(BaseModel):
    maquinaria_id: int
    tipo: str
    descripcion: Optional[str] = None
    costo_repuestos: Optional[float] = 0
    costo_mano_obra: Optional[float] = 0
    costo_total: Optional[float] = 0
    fecha: Optional[str] = None
    responsable: Optional[str] = None
    estado: Optional[str] = "pendiente"
    costo: Optional[float] = None
    
    # Nuevos campos para mano de obra
    tecnico_nombre: Optional[str] = None
    horas_trabajo: Optional[float] = None
    tarifa_horaria: Optional[float] = None
    
    # Nuevos campos para repuestos
    repuesto_descripcion: Optional[str] = None
    repuesto_cantidad: Optional[float] = None
    repuesto_precio_unitario: Optional[float] = None

class MantenimientoResponse(BaseModel):
    id: int
    maquinaria_id: int
    tipo: str
    descripcion: Optional[str]
    costo_repuestos: float
    costo_mano_obra: float
    costo_total: float
    estado: str
    fecha_programada: Optional[datetime]
    fecha_realizacion: Optional[datetime]
    responsable: Optional[str]
    fecha_creacion: datetime

    class Config:
        from_attributes = True

@router.post("/", response_model=MantenimientoResponse)
async def crear_mantenimiento(mant: MantenimientoCreate, db: Session = Depends(get_db)):
    # Calcular costos si vienen vacíos
    costo_mano_obra = mant.costo_mano_obra or 0
    costo_repuestos = mant.costo_repuestos or 0
    
    # Si no vienen costos calculados, calcularlos a partir de componentes
    if costo_mano_obra == 0 and (mant.horas_trabajo or 0) > 0:
        costo_mano_obra = (mant.horas_trabajo or 0) * (mant.tarifa_horaria or 0)
    
    if costo_repuestos == 0 and (mant.repuesto_cantidad or 0) > 0:
        costo_repuestos = (mant.repuesto_cantidad or 0) * (mant.repuesto_precio_unitario or 0)
    
    # Usar costo_total si viene, sino sumar componentes
    costo_total = mant.costo_total or mant.costo or (costo_mano_obra + costo_repuestos)
    
    # Convertir fecha string a datetime si es necesario
    fecha_a_usar = None
    if mant.fecha:
        try:
            from datetime import datetime as dt
            fecha_a_usar = dt.fromisoformat(mant.fecha) if isinstance(mant.fecha, str) else mant.fecha
        except:
            pass
    
    db_mant = Mantenimiento(
        maquinaria_id=mant.maquinaria_id,
        tipo=mant.tipo,
        descripcion=mant.descripcion,
        costo_repuestos=costo_repuestos,
        costo_mano_obra=costo_mano_obra,
        fecha_programada=fecha_a_usar,
        responsable=mant.responsable,
        estado=mant.estado or "pendiente"
    )
    db_mant.costo_total = costo_total
    
    db.add(db_mant)
    db.commit()
    db.refresh(db_mant)
    return db_mant

@router.get("/", response_model=list[MantenimientoResponse])
async def listar_mantenimientos(db: Session = Depends(get_db)):
    mantenimientos = db.query(Mantenimiento).all()
    return mantenimientos

@router.get("/{mant_id}", response_model=MantenimientoResponse)
async def obtener_mantenimiento(mant_id: int, db: Session = Depends(get_db)):
    mant = db.query(Mantenimiento).filter(Mantenimiento.id == mant_id).first()
    if not mant:
        raise HTTPException(status_code=404, detail="Mantenimiento no encontrado")
    return mant

@router.put("/{mant_id}", response_model=MantenimientoResponse)
async def actualizar_mantenimiento(mant_id: int, datos: MantenimientoCreate, db: Session = Depends(get_db)):
    mant = db.query(Mantenimiento).filter(Mantenimiento.id == mant_id).first()
    if not mant:
        raise HTTPException(status_code=404, detail="Mantenimiento no encontrado")
    
    for key, value in datos.dict(exclude_unset=True).items():
        setattr(mant, key, value)
    
    mant.costo_total = (mant.costo_repuestos or 0) + (mant.costo_mano_obra or 0)
    db.commit()
    db.refresh(mant)
    return mant

@router.delete("/{mant_id}")
async def eliminar_mantenimiento(mant_id: int, db: Session = Depends(get_db)):
    mant = db.query(Mantenimiento).filter(Mantenimiento.id == mant_id).first()
    if not mant:
        raise HTTPException(status_code=404, detail="Mantenimiento no encontrado")
    
    db.delete(mant)
    db.commit()
    return {"detail": "Mantenimiento eliminado"}
