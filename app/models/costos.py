from sqlalchemy import Column, Integer, String, Float, DateTime, Text, ForeignKey, Date, Enum
from sqlalchemy.sql import func
from app.database import Base
import enum
from datetime import datetime

class EstadoCotizacion(str, enum.Enum):
    """Estados posibles de una cotización"""
    PENDIENTE = "pendiente"
    APROBADA = "aprobada"
    RECHAZADA = "rechazada"
    PARCIAL = "parcial"
    CANCELADA = "cancelada"

class Cotizaciones(Base):
    __tablename__ = "cotizaciones_detalladas"
    
    id = Column(Integer, primary_key=True, index=True)
    numero_cotizacion = Column(String(50), unique=True, nullable=False, index=True)
    cliente_id = Column(Integer, nullable=False)
    proyecto_id = Column(Integer, nullable=True)
    
    # ===== INFORMACIÓN GENERAL =====
    descripcion = Column(Text, nullable=True)  # Descripción del trabajo a cotizar
    alcance = Column(Text, nullable=True)  # Alcance del proyecto
    
    # ===== DETALLES TÉCNICOS =====
    tipo_carroceria = Column(String(100), nullable=True)  # Tipo de carrocería
    material = Column(String(100), nullable=True)  # Material principal
    dimensiones = Column(String(200), nullable=True)  # Largo x Ancho x Alto
    peso_estimado = Column(Float, nullable=True)  # kg
    especificaciones_tecnicas = Column(Text, nullable=True)
    
    # ===== COSTOS DESGLOSADOS =====
    costo_materiales = Column(Float, default=0)  # Costo de materiales
    costo_mano_obra = Column(Float, default=0)  # Costo de mano de obra
    costo_maquinaria = Column(Float, default=0)  # Uso de maquinaria
    otros_costos = Column(Float, default=0)  # Otros gastos
    
    subtotal = Column(Float, default=0)  # Suma de todos los costos
    impuesto = Column(Float, default=0)  # IVA u otro impuesto
    porcentaje_impuesto = Column(Float, default=19)  # Porcentaje de impuesto (ej: 19%)
    
    descuento = Column(Float, default=0)  # Descuento (en valor)
    porcentaje_descuento = Column(Float, default=0)  # Porcentaje de descuento
    
    total_cotizacion = Column(Float, default=0)  # Costo final: subtotal + impuesto - descuento
    margen_ganancia = Column(Float, default=20)  # Margen de ganancia (%)
    
    # ===== TIEMPOS =====
    dias_ejecucion = Column(Integer, nullable=True)  # Días estimados para el trabajo
    fecha_entrega_estimada = Column(Date, nullable=True)
    
    # ===== VALIDEZ Y ESTADO =====
    dias_validez_cotizacion = Column(Integer, default=30)  # Días que es válida la cotización
    fecha_emision = Column(DateTime(timezone=True), nullable=False, default=datetime.utcnow)
    fecha_vencimiento = Column(Date, nullable=True)
    estado = Column(String(50), default=EstadoCotizacion.PENDIENTE)  # pendiente, aprobada, rechazada, etc.
    
    # ===== NOTAS =====
    condiciones_pago = Column(Text, nullable=True)  # Ej: 50% adelanto, 50% contra entrega
    notas_adicionales = Column(Text, nullable=True)  # Observaciones
    garantia_meses = Column(Integer, default=0)  # Meses de garantía
    
    # ===== AUDITORÍA =====
    usuario_creacion = Column(String(100), nullable=True)
    usuario_aprobacion = Column(String(100), nullable=True)
    fecha_aprobacion = Column(DateTime(timezone=True), nullable=True)
    
    fecha_creacion = Column(DateTime(timezone=True), server_default=func.now())
    fecha_actualizacion = Column(DateTime(timezone=True), onupdate=func.now())
    
    # ===== MÉTODOS =====
    def calcular_subtotal(self):
        """Calcula el subtotal sin impuestos"""
        self.subtotal = (self.costo_materiales + self.costo_mano_obra + 
                        self.costo_maquinaria + self.otros_costos)
        return self.subtotal
    
    def calcular_impuesto(self):
        """Calcula el valor del impuesto"""
        self.impuesto = self.subtotal * (self.porcentaje_impuesto / 100)
        return self.impuesto
    
    def calcular_descuento(self):
        """Calcula el valor del descuento si se define por porcentaje"""
        if self.porcentaje_descuento > 0 and self.descuento == 0:
            self.descuento = self.subtotal * (self.porcentaje_descuento / 100)
        return self.descuento
    
    def calcular_total(self):
        """Calcula el total final de la cotización"""
        self.subtotal = self.calcular_subtotal()
        self.impuesto = self.calcular_impuesto()
        self.descuento = self.calcular_descuento()
        self.total_cotizacion = self.subtotal + self.impuesto - self.descuento
        return self.total_cotizacion
    
    def calcular_fecha_vencimiento(self):
        """Calcula la fecha de vencimiento según los días de validez"""
        from datetime import timedelta
        if isinstance(self.fecha_emision, datetime):
            self.fecha_vencimiento = (self.fecha_emision + timedelta(days=self.dias_validez_cotizacion)).date()
        return self.fecha_vencimiento
    
    def aprobar_cotizacion(self, usuario=None):
        """Aprueba la cotización"""
        self.estado = EstadoCotizacion.APROBADA
        self.usuario_aprobacion = usuario
        self.fecha_aprobacion = datetime.utcnow()
        return True
    
    def rechazar_cotizacion(self):
        """Rechaza la cotización"""
        self.estado = EstadoCotizacion.RECHAZADA
        return True
    
    def __repr__(self):
        return (f"<Cotizaciones(id={self.id}, numero={self.numero_cotizacion}, "
                f"total={self.total_cotizacion}, estado={self.estado})>")
