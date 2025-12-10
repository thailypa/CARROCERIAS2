from sqlalchemy import Column, Integer, String, Float, DateTime
from sqlalchemy.sql import func
from app.database import Base
from datetime import datetime

class Costo(Base):
    __tablename__ = "costos_simple"
    
    id = Column(Integer, primary_key=True, index=True)
    concepto = Column(String(200), nullable=False)
    categoria = Column(String(100), nullable=False)
    monto = Column(Float, nullable=False, default=0)
    fecha = Column(String(50), nullable=True)
    descripcion = Column(String(500), nullable=True)
    
    fecha_creacion = Column(DateTime(timezone=True), server_default=func.now())
    
    def __repr__(self):
        return f"<Costo(id={self.id}, concepto={self.concepto}, monto={self.monto})>"
