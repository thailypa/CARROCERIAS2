from sqlalchemy import Column, Integer, String, Float, DateTime, Text, ForeignKey
from sqlalchemy.sql import func
from app.database import Base

class Cotizacion(Base):
    __tablename__ = "cotizaciones"
    
    id = Column(Integer, primary_key=True, index=True)
    numero = Column(String(50), unique=True, nullable=False, index=True)
    cliente = Column(String(100), nullable=False)
    email = Column(String(100), nullable=True)
    telefono = Column(String(20), nullable=True)
    
    # Detalles técnicos
    tipo_carroceria = Column(String(100), nullable=False)
    descripcion = Column(Text, nullable=True)
    material = Column(String(50), nullable=True)
    
    # Datos técnicos
    largo = Column(Float, nullable=True)
    ancho = Column(Float, nullable=True)
    altura = Column(Float, nullable=True)
    peso_estimado = Column(Float, nullable=True)
    
    # Costos
    costo_material = Column(Float, default=0)
    costo_mano_obra = Column(Float, default=0)
    otros_costos = Column(Float, default=0)
    subtotal = Column(Float, default=0)
    impuestos = Column(Float, default=0)
    total = Column(Float, default=0)
    
    # Estado
    estado = Column(String(50), default="pendiente")  # pendiente, aprobada, rechazada, cancelada
    usuario_id = Column(Integer, ForeignKey("usuarios.id"), nullable=True)
    
    fecha_creacion = Column(DateTime(timezone=True), server_default=func.now())
    fecha_actualizacion = Column(DateTime(timezone=True), onupdate=func.now())
    
    def __repr__(self):
        return f"<Cotizacion(id={self.id}, numero={self.numero}, cliente={self.cliente})>"
