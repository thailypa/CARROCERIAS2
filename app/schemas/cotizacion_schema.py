from pydantic import BaseModel
from typing import Optional
from datetime import datetime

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
    costo_material: Optional[float] = 0
    costo_mano_obra: Optional[float] = 0
    otros_costos: Optional[float] = 0

class CotizacionUpdate(BaseModel):
    cliente: Optional[str] = None
    email: Optional[str] = None
    telefono: Optional[str] = None
    tipo_carroceria: Optional[str] = None
    descripcion: Optional[str] = None
    material: Optional[str] = None
    largo: Optional[float] = None
    ancho: Optional[float] = None
    altura: Optional[float] = None
    costo_material: Optional[float] = None
    costo_mano_obra: Optional[float] = None
    otros_costos: Optional[float] = None
    estado: Optional[str] = None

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
    fecha_actualizacion: Optional[datetime]

    class Config:
        from_attributes = True
