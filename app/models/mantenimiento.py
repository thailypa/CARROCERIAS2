from sqlalchemy import Column, Integer, String, Float, DateTime, Text, ForeignKey
from sqlalchemy.sql import func
from app.database import Base

class Mantenimiento(Base):
    __tablename__ = "mantenimientos"
    
    id = Column(Integer, primary_key=True, index=True)
    maquinaria_id = Column(Integer, ForeignKey("maquinaria.id"), nullable=False)
    tipo = Column(String(100), nullable=False)  # preventivo, correctivo
    descripcion = Column(Text, nullable=True)
    
    # Costos
    costo_repuestos = Column(Float, default=0)
    costo_mano_obra = Column(Float, default=0)
    costo_total = Column(Float, default=0)
    
    # Fechas
    fecha_programada = Column(DateTime(timezone=True), nullable=True)
    fecha_realizacion = Column(DateTime(timezone=True), nullable=True)
    horas_mano_obra = Column(Float, default=0)
    
    # Estado
    estado = Column(String(50), default="pendiente")  # pendiente, en_progreso, completado
    responsable = Column(String(100), nullable=True)
    notas = Column(Text, nullable=True)
    
    fecha_creacion = Column(DateTime(timezone=True), server_default=func.now())
    
    def __repr__(self):
        return f"<Mantenimiento(id={self.id}, maquinaria_id={self.maquinaria_id}, tipo={self.tipo})>"
