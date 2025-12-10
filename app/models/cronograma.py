from sqlalchemy import Column, Integer, String, DateTime, Text, ForeignKey, Float
from sqlalchemy.sql import func
from app.database import Base

class Cronograma(Base):
    __tablename__ = "cronogramas"
    
    id = Column(Integer, primary_key=True, index=True)
    cotizacion_id = Column(Integer, ForeignKey("cotizaciones.id"), nullable=False)
    nombre = Column(String(100), nullable=False)
    descripcion = Column(Text, nullable=True)
    
    # Fases del proyecto
    fase = Column(String(100), nullable=False)  # diseño, materiales, producción, acabado, entrega
    
    # Fechas
    fecha_inicio = Column(DateTime(timezone=True), nullable=False)
    fecha_fin_planificada = Column(DateTime(timezone=True), nullable=False)
    fecha_fin_real = Column(DateTime(timezone=True), nullable=True)
    
    # Avance
    porcentaje_avance = Column(Float, default=0)
    estado = Column(String(50), default="pendiente")  # pendiente, en_progreso, completado
    responsable = Column(String(100), nullable=True)
    
    # Observaciones
    observaciones = Column(Text, nullable=True)
    
    fecha_creacion = Column(DateTime(timezone=True), server_default=func.now())
    
    def __repr__(self):
        return f"<Cronograma(id={self.id}, cotizacion_id={self.cotizacion_id}, fase={self.fase})>"
