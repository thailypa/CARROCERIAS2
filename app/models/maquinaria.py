from sqlalchemy import Column, Integer, String, Float, DateTime, Text, Boolean
from sqlalchemy.sql import func
from app.database import Base

class Maquinaria(Base):
    __tablename__ = "maquinaria"
    
    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String(100), nullable=False, unique=True, index=True)
    codigo = Column(String(50), unique=True, nullable=False)
    descripcion = Column(Text, nullable=True)
    tipo = Column(String(100), nullable=False)
    
    # Especificaciones técnicas
    modelo = Column(String(100), nullable=True)
    marca = Column(String(100), nullable=True)
    potencia = Column(String(50), nullable=True)
    capacidad = Column(String(100), nullable=True)
    
    # Costos y mantenimiento
    costo_adquisicion = Column(Float, default=0)
    costo_mantenimiento_mensual = Column(Float, default=0)
    costo_operacion_hora = Column(Float, default=0)
    
    # Estado
    activa = Column(Boolean, default=True)
    fecha_adquisicion = Column(DateTime(timezone=True), nullable=True)
    ultimo_mantenimiento = Column(DateTime(timezone=True), nullable=True)
    proxima_mantencion = Column(DateTime(timezone=True), nullable=True)
    
    fecha_creacion = Column(DateTime(timezone=True), server_default=func.now())
    fecha_actualizacion = Column(DateTime(timezone=True), onupdate=func.now())
    
    def __repr__(self):
        return f"<Maquinaria(id={self.id}, nombre={self.nombre}, tipo={self.tipo})>"
