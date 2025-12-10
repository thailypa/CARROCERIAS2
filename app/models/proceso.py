from sqlalchemy import Column, Integer, String, DateTime, Text, Float
from sqlalchemy.sql import func
from app.database import Base

class ProcesoProductivo(Base):
    __tablename__ = "procesos_productivos"
    
    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(100), nullable=False)
    descripcion = Column(Text, nullable=True)
    
    # Detalles del proceso
    orden = Column(Integer, default=0)  # Orden de ejecución
    tipo = Column(String(100), nullable=False)  # soldadura, corte, pintura, ensamble, etc.
    tiempo_estimado_horas = Column(Float, default=0)
    maquinaria_requerida = Column(String(500), nullable=True)  # JSON o comma-separated
    
    # Recursos
    personal_requerido = Column(Integer, default=1)
    materiales_utilizados = Column(Text, nullable=True)
    
    # Calidad
    criterios_aceptacion = Column(Text, nullable=True)
    frecuencia_inspeccion = Column(String(50), nullable=True)
    
    # Estado
    activo = Column(Integer, default=1)
    
    fecha_creacion = Column(DateTime(timezone=True), server_default=func.now())
    fecha_actualizacion = Column(DateTime(timezone=True), onupdate=func.now())
    
    def __repr__(self):
        return f"<ProcesoProductivo(id={self.id}, nombre={self.nombre}, tipo={self.tipo})>"
