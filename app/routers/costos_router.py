from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.costos import Cotizaciones
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

router = APIRouter(prefix="/api/costos", tags=["Costos"])

class CostosCreate(BaseModel):
    descripcion: Optional[str] = None
    costo_mano_obra: Optional[float] = 0
    costo_repuestos: Optional[float] = 0
    otros_costos: Optional[float] = 0
    total_cotizacion: Optional[float] = None
    estado: Optional[str] = "pendiente"
    
    # Campos opcionales para compatibilidad
    categoria: Optional[str] = None
    concepto: Optional[str] = None
    monto: Optional[float] = None
    costo_unitario: Optional[float] = None
    cantidad: Optional[float] = None
    costo_total: Optional[float] = None
    fecha: Optional[str] = None
    
    class Config:
        coerce_numbers_to_str = False

class CostosResponse(BaseModel):
    id: int
    numero_cotizacion: str
    descripcion: Optional[str]
    costo_mano_obra: float
    costo_materiales: float
    otros_costos: float
    total_cotizacion: float
    estado: str
    fecha_creacion: datetime
    fecha_actualizacion: Optional[datetime]
    
    # Aliases para compatibilidad frontend
    @property
    def monto(self) -> float:
        return self.total_cotizacion
    
    @property
    def costo_total(self) -> float:
        return self.total_cotizacion
    
    @property
    def concepto(self) -> Optional[str]:
        return self.descripcion
    
    @property
    def categoria(self) -> str:
        if self.costo_mano_obra > 0:
            return "Mano de Obra"
        elif self.costo_materiales > 0:
            return "Materiales"
        else:
            return "Otros"

    class Config:
        from_attributes = True

@router.post("/")
async def crear_costo(costo: CostosCreate, db: Session = Depends(get_db)):
    try:
        print(f"\n=== DEBUG COSTO ===")
        print(f"Datos recibidos: {costo.dict()}")
        print(f"monto: {costo.monto} (type: {type(costo.monto)})")
        print(f"total_cotizacion: {costo.total_cotizacion}")
        print(f"costo_total: {costo.costo_total}")
        print(f"concepto: {costo.concepto}")
        print(f"categoria: {costo.categoria}")
        print(f"=================\n")
        
        # El monto viene del formulario, es el valor total
        costo_total = costo.monto or costo.total_cotizacion or costo.costo_total or 0
        
        # Permitir montos de 0 por ahora
        # if costo_total == 0:
        #     raise HTTPException(status_code=400, detail="El monto debe ser mayor a 0")
        
        # Si viene concepto pero no descripcion, usar concepto como descripcion
        descripcion_final = costo.descripcion or costo.concepto or "Sin descripción"
        
        # Mapear categoría a campos específicos de costos
        costo_mano_obra = 0
        costo_materiales = 0
        otros_costos = 0
        
        categoria = (costo.categoria or "").lower()
        if "mano" in categoria or "labor" in categoria or "trabajo" in categoria:
            costo_mano_obra = costo_total
        elif "material" in categoria or "repuesto" in categoria:
            costo_materiales = costo_total
        else:
            otros_costos = costo_total
        
        db_costo = Cotizaciones(
            numero_cotizacion=f"COT-{int(datetime.now().timestamp())}",
            cliente_id=1,
            descripcion=descripcion_final,
            costo_mano_obra=costo_mano_obra,
            costo_materiales=costo_materiales,
            otros_costos=otros_costos,
            subtotal=costo_total,
            total_cotizacion=costo_total,
            estado="pendiente"
        )
        
        db.add(db_costo)
        db.commit()
        db.refresh(db_costo)
        
        return {
            "id": db_costo.id,
            "numero_cotizacion": db_costo.numero_cotizacion,
            "total_cotizacion": db_costo.total_cotizacion,
            "estado": db_costo.estado,
            "concepto": descripcion_final,
            "categoria": costo.categoria,
            "monto": costo_total
        }
    except Exception as e:
        db.rollback()
        print(f"Error al crear costo: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=400, detail=f"Error: {str(e)}")

@router.get("/", response_model=list[CostosResponse])
async def listar_costos(db: Session = Depends(get_db)):
    costos = db.query(Cotizaciones).all()
    return costos

@router.get("/{costo_id}", response_model=CostosResponse)
async def obtener_costo(costo_id: int, db: Session = Depends(get_db)):
    costo = db.query(Cotizaciones).filter(Cotizaciones.id == costo_id).first()
    if not costo:
        raise HTTPException(status_code=404, detail="Costo no encontrado")
    return costo

@router.put("/{costo_id}", response_model=CostosResponse)
async def actualizar_costo(costo_id: int, datos: CostosCreate, db: Session = Depends(get_db)):
    costo = db.query(Cotizaciones).filter(Cotizaciones.id == costo_id).first()
    if not costo:
        raise HTTPException(status_code=404, detail="Costo no encontrado")
    
    for key, value in datos.dict(exclude_unset=True).items():
        if value is not None and hasattr(costo, key):
            setattr(costo, key, value)
    
    costo.fecha_actualizacion = datetime.now()
    db.commit()
    db.refresh(costo)
    return costo

@router.delete("/{costo_id}")
async def eliminar_costo(costo_id: int, db: Session = Depends(get_db)):
    costo = db.query(Cotizaciones).filter(Cotizaciones.id == costo_id).first()
    if not costo:
        raise HTTPException(status_code=404, detail="Costo no encontrado")
    
    db.delete(costo)
    db.commit()
    return {"detail": "Costo eliminado"}
