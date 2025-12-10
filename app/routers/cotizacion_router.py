from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models.cotizacion import Cotizacion
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

router = APIRouter(prefix="/api/cotizaciones", tags=["Cotizaciones"])

class CotizacionCreate(BaseModel):
    cliente: str
    email: Optional[str] = None
    telefono: Optional[str] = None
    tipo_carroceria: str
    descripcion: Optional[str] = None
    material: Optional[str] = None
    largo: Optional[float] = None
    ancho: Optional[float] = None
    altura: Optional[float] = None
    peso_estimado: Optional[float] = None
    costo_material: Optional[float] = 0
    costo_mano_obra: Optional[float] = 0
    otros_costos: Optional[float] = 0
    estado: Optional[str] = "pendiente"

class CotizacionResponse(BaseModel):
    id: int
    numero: str
    cliente: str
    email: Optional[str]
    telefono: Optional[str]
    tipo_carroceria: str
    descripcion: Optional[str]
    material: Optional[str]
    largo: Optional[float]
    ancho: Optional[float]
    altura: Optional[float]
    peso_estimado: Optional[float]
    costo_material: float
    costo_mano_obra: float
    otros_costos: float
    subtotal: float
    impuestos: float
    total: float
    estado: str
    fecha_creacion: datetime
    
    class Config:
        from_attributes = True

@router.post("/", response_model=CotizacionResponse)
async def crear_cotizacion(cot: CotizacionCreate, db: Session = Depends(get_db)):
    try:
        import random
        timestamp = int(datetime.now().timestamp())
        random_str = ''.join(random.choices('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', k=4))
        numero = f"COT-{timestamp}-{random_str}"
        
        subtotal = (cot.costo_material or 0) + (cot.costo_mano_obra or 0) + (cot.otros_costos or 0)
        impuestos = subtotal * 0.19
        total = subtotal + impuestos
        
        db_cot = Cotizacion(
            numero=numero,
            cliente=cot.cliente,
            email=cot.email,
            telefono=cot.telefono,
            tipo_carroceria=cot.tipo_carroceria,
            descripcion=cot.descripcion,
            material=cot.material,
            largo=cot.largo,
            ancho=cot.ancho,
            altura=cot.altura,
            peso_estimado=cot.peso_estimado,
            costo_material=cot.costo_material or 0,
            costo_mano_obra=cot.costo_mano_obra or 0,
            otros_costos=cot.otros_costos or 0,
            subtotal=subtotal,
            impuestos=impuestos,
            total=total,
            estado=cot.estado or "pendiente"
        )
        
        db.add(db_cot)
        db.commit()
        db.refresh(db_cot)
        return db_cot
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/", response_model=list[CotizacionResponse])
async def listar_cotizaciones(db: Session = Depends(get_db)):
    return db.query(Cotizacion).all()

@router.get("/{cotizacion_id}", response_model=CotizacionResponse)
async def obtener_cotizacion(cotizacion_id: int, db: Session = Depends(get_db)):
    cot = db.query(Cotizacion).filter(Cotizacion.id == cotizacion_id).first()
    if not cot:
        raise HTTPException(status_code=404, detail="Cotización no encontrada")
    return cot

@router.put("/{cotizacion_id}", response_model=CotizacionResponse)
async def actualizar_cotizacion(cotizacion_id: int, datos: CotizacionCreate, db: Session = Depends(get_db)):
    cot = db.query(Cotizacion).filter(Cotizacion.id == cotizacion_id).first()
    if not cot:
        raise HTTPException(status_code=404, detail="Cotización no encontrada")
    
    cot.cliente = datos.cliente
    cot.email = datos.email
    cot.telefono = datos.telefono
    cot.tipo_carroceria = datos.tipo_carroceria
    cot.descripcion = datos.descripcion
    cot.material = datos.material
    cot.largo = datos.largo
    cot.ancho = datos.ancho
    cot.altura = datos.altura
    cot.peso_estimado = datos.peso_estimado
    cot.costo_material = datos.costo_material or 0
    cot.costo_mano_obra = datos.costo_mano_obra or 0
    cot.otros_costos = datos.otros_costos or 0
    cot.subtotal = cot.costo_material + cot.costo_mano_obra + cot.otros_costos
    cot.impuestos = cot.subtotal * 0.19
    cot.total = cot.subtotal + cot.impuestos
    cot.estado = datos.estado or "pendiente"
    cot.fecha_actualizacion = datetime.now()
    
    db.commit()
    db.refresh(cot)
    return cot

@router.delete("/{cotizacion_id}")
async def eliminar_cotizacion(cotizacion_id: int, db: Session = Depends(get_db)):
    cot = db.query(Cotizacion).filter(Cotizacion.id == cotizacion_id).first()
    if not cot:
        raise HTTPException(status_code=404, detail="Cotización no encontrada")
    
    db.delete(cot)
    db.commit()
    return {"mensaje": "Cotización eliminada"}

@router.patch("/{cotizacion_id}/estado/{nuevo_estado}")
async def cambiar_estado(cotizacion_id: int, nuevo_estado: str, db: Session = Depends(get_db)):
    """Cambia el estado de una cotización"""
    cot = db.query(Cotizacion).filter(Cotizacion.id == cotizacion_id).first()
    if not cot:
        raise HTTPException(status_code=404, detail="Cotización no encontrada")
    
    cot.estado = nuevo_estado.lower()
    cot.fecha_actualizacion = datetime.now()
    db.commit()
    db.refresh(cot)
    return cot
