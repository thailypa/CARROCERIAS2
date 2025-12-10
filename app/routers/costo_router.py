from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.costo import Costo
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

router = APIRouter(prefix="/api/costo", tags=["Costo"])

class CostoCreate(BaseModel):
    concepto: str
    categoria: str
    monto: float
    fecha: Optional[str] = None
    descripcion: Optional[str] = None

class CostoResponse(BaseModel):
    id: int
    concepto: str
    categoria: str
    monto: float
    fecha: Optional[str]
    descripcion: Optional[str]
    fecha_creacion: datetime
    
    class Config:
        from_attributes = True

@router.post("/", response_model=CostoResponse)
async def crear_costo(costo: CostoCreate, db: Session = Depends(get_db)):
    try:
        db_costo = Costo(
            concepto=costo.concepto,
            categoria=costo.categoria,
            monto=costo.monto,
            fecha=costo.fecha,
            descripcion=costo.descripcion
        )
        
        db.add(db_costo)
        db.commit()
        db.refresh(db_costo)
        return db_costo
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(e))

@router.get("/", response_model=list[CostoResponse])
async def listar_costos(db: Session = Depends(get_db)):
    return db.query(Costo).all()

@router.get("/{costo_id}", response_model=CostoResponse)
async def obtener_costo(costo_id: int, db: Session = Depends(get_db)):
    costo = db.query(Costo).filter(Costo.id == costo_id).first()
    if not costo:
        raise HTTPException(status_code=404, detail="Costo no encontrado")
    return costo

@router.delete("/{costo_id}")
async def eliminar_costo(costo_id: int, db: Session = Depends(get_db)):
    costo = db.query(Costo).filter(Costo.id == costo_id).first()
    if not costo:
        raise HTTPException(status_code=404, detail="Costo no encontrado")
    
    db.delete(costo)
    db.commit()
    return {"mensaje": "Costo eliminado"}
