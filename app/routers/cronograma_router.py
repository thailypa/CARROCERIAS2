from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.cronograma import Cronograma
from pydantic import BaseModel
from typing import Optional
from datetime import datetime

router = APIRouter(prefix="/api/cronogramas", tags=["Cronogramas"])

class CronogramaCreate(BaseModel):
    cotizacion_id: Optional[int] = 1  # ID por defecto si no se proporciona
    nombre: Optional[str] = None
    descripcion: Optional[str] = None
    fase: Optional[str] = "producción"  # Fase por defecto
    fecha_inicio: Optional[str] = None  # Aceptar como string para más flexibilidad
    fecha_fin_planificada: Optional[str] = None  # Aceptar como string para más flexibilidad
    responsable: Optional[str] = None
    estado: Optional[str] = "pendiente"

class CronogramaUpdate(BaseModel):
    nombre: Optional[str] = None
    descripcion: Optional[str] = None
    fase: Optional[str] = None
    fecha_inicio: Optional[str] = None  # Aceptar como string
    fecha_fin_planificada: Optional[str] = None  # Aceptar como string
    fecha_fin_real: Optional[str] = None  # Aceptar como string
    porcentaje_avance: Optional[float] = None
    estado: Optional[str] = None
    responsable: Optional[str] = None
    observaciones: Optional[str] = None

class CronogramaResponse(BaseModel):
    id: int
    cotizacion_id: int
    nombre: str
    descripcion: Optional[str]
    fase: str
    fecha_inicio: datetime
    fecha_fin_planificada: datetime
    fecha_fin_real: Optional[datetime]
    porcentaje_avance: float
    estado: str
    responsable: Optional[str]
    observaciones: Optional[str]
    fecha_creacion: datetime

    class Config:
        from_attributes = True

@router.post("/", response_model=CronogramaResponse)
async def crear_cronograma(cron: CronogramaCreate, db: Session = Depends(get_db)):
    try:
        # Convertir strings a datetime
        from dateutil import parser as date_parser
        from datetime import timedelta
        
        # Si no hay fechas, usar fechas por defecto
        if cron.fecha_inicio:
            fecha_inicio = date_parser.parse(cron.fecha_inicio)
        else:
            fecha_inicio = datetime.now()
        
        if cron.fecha_fin_planificada:
            fecha_fin = date_parser.parse(cron.fecha_fin_planificada)
        else:
            fecha_fin = fecha_inicio + timedelta(days=7)  # 7 días por defecto
        
        db_cron = Cronograma(
            cotizacion_id=cron.cotizacion_id or 1,
            nombre=cron.nombre or f"Cronograma {datetime.now().strftime('%Y%m%d%H%M%S')}",
            descripcion=cron.descripcion or "Sin descripción",
            fase=cron.fase or "producción",
            fecha_inicio=fecha_inicio,
            fecha_fin_planificada=fecha_fin,
            responsable=cron.responsable,
            estado=cron.estado or "pendiente",
            porcentaje_avance=0
        )
        
        db.add(db_cron)
        db.commit()
        db.refresh(db_cron)
        return db_cron
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Error al crear cronograma: {str(e)}")

@router.get("/", response_model=list[CronogramaResponse])
async def listar_cronogramas(db: Session = Depends(get_db)):
    cronogramas = db.query(Cronograma).all()
    return cronogramas

@router.get("/{cronograma_id}", response_model=CronogramaResponse)
async def obtener_cronograma(cronograma_id: int, db: Session = Depends(get_db)):
    cronograma = db.query(Cronograma).filter(Cronograma.id == cronograma_id).first()
    if not cronograma:
        raise HTTPException(status_code=404, detail="Cronograma no encontrado")
    return cronograma

@router.put("/{cronograma_id}", response_model=CronogramaResponse)
async def actualizar_cronograma(cronograma_id: int, datos: CronogramaUpdate, db: Session = Depends(get_db)):
    try:
        cronograma = db.query(Cronograma).filter(Cronograma.id == cronograma_id).first()
        if not cronograma:
            raise HTTPException(status_code=404, detail="Cronograma no encontrado")
        
        from dateutil import parser as date_parser
        
        # Procesar datos para convertir strings a datetime
        datos_dict = datos.dict(exclude_unset=True)
        
        if 'fecha_inicio' in datos_dict and isinstance(datos_dict['fecha_inicio'], str):
            datos_dict['fecha_inicio'] = date_parser.parse(datos_dict['fecha_inicio'])
        if 'fecha_fin_planificada' in datos_dict and isinstance(datos_dict['fecha_fin_planificada'], str):
            datos_dict['fecha_fin_planificada'] = date_parser.parse(datos_dict['fecha_fin_planificada'])
        if 'fecha_fin_real' in datos_dict and isinstance(datos_dict['fecha_fin_real'], str):
            datos_dict['fecha_fin_real'] = date_parser.parse(datos_dict['fecha_fin_real'])
        
        for key, value in datos_dict.items():
            setattr(cronograma, key, value)
        
        db.commit()
        db.refresh(cronograma)
        return cronograma
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=400, detail=f"Error al actualizar cronograma: {str(e)}")

@router.delete("/{cronograma_id}")
async def eliminar_cronograma(cronograma_id: int, db: Session = Depends(get_db)):
    cronograma = db.query(Cronograma).filter(Cronograma.id == cronograma_id).first()
    if not cronograma:
        raise HTTPException(status_code=404, detail="Cronograma no encontrado")
    
    db.delete(cronograma)
    db.commit()
    return {"detail": "Cronograma eliminado"}
