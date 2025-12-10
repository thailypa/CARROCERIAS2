#!/usr/bin/env python3
"""
Script para inicializar la base de datos con datos de ejemplo.
Ejecutar: python init_db.py
"""

from sqlalchemy.orm import Session
from app.database import SessionLocal, engine, Base
from app.models.usuario import Usuario
from app.models.maquinaria import Maquinaria
from app.models.proceso import ProcesoProductivo
from app.core.security import get_password_hash
from datetime import datetime, timedelta

def init_database():
    """Inicializar BD con tablas y datos de ejemplo"""
    
    # Crear todas las tablas
    Base.metadata.create_all(bind=engine)
    print("✓ Tablas creadas exitosamente")
    
    db = SessionLocal()
    
    try:
        # Crear usuarios de ejemplo
        usuarios_datos = [
            {
                "nombre": "Admin",
                "email": "admin@carrocerias.com",
                "password": "admin123",
                "rol": "admin"
            },
            {
                "nombre": "Juan Vendedor",
                "email": "juan@carrocerias.com",
                "password": "juan123",
                "rol": "vendedor"
            },
            {
                "nombre": "María Operaria",
                "email": "maria@carrocerias.com",
                "password": "maria123",
                "rol": "usuario"
            }
        ]
        
        for user_data in usuarios_datos:
            usuario_existe = db.query(Usuario).filter(Usuario.email == user_data["email"]).first()
            if not usuario_existe:
                usuario = Usuario(
                    nombre=user_data["nombre"],
                    email=user_data["email"],
                    password=get_password_hash(user_data["password"]),
                    rol=user_data["rol"],
                    activo=True
                )
                db.add(usuario)
        
        db.commit()
        print("✓ Usuarios creados exitosamente")
        
        # Crear máquinas de ejemplo
        maquinas_datos = [
            {
                "nombre": "Soldadora MIG 500A",
                "codigo": "SOLD-001",
                "tipo": "Soldadura",
                "marca": "ESAB",
                "modelo": "PowerArc 500",
                "potencia": "500A",
                "capacidad": "6mm",
                "costo_adquisicion": 8500.00,
                "costo_mantenimiento_mensual": 150.00,
                "costo_operacion_hora": 25.00
            },
            {
                "nombre": "Fresadora CNC",
                "codigo": "FRES-001",
                "tipo": "Mecanizado",
                "marca": "Fanuc",
                "modelo": "Robodrill",
                "potencia": "15 HP",
                "capacidad": "XYZ 600x400x400",
                "costo_adquisicion": 45000.00,
                "costo_mantenimiento_mensual": 400.00,
                "costo_operacion_hora": 60.00
            },
            {
                "nombre": "Tornos automáticos",
                "codigo": "TORN-001",
                "tipo": "Torneado",
                "marca": "Pinacho",
                "modelo": "Hydraturn 480",
                "potencia": "20 HP",
                "capacidad": "Ø480mm",
                "costo_adquisicion": 35000.00,
                "costo_mantenimiento_mensual": 300.00,
                "costo_operacion_hora": 45.00
            },
            {
                "nombre": "Compresor Industrial",
                "codigo": "COMP-001",
                "tipo": "Neumática",
                "marca": "Atlas Copco",
                "modelo": "GA 110 VSD",
                "potencia": "110 kW",
                "capacidad": "800 m³/h",
                "costo_adquisicion": 12000.00,
                "costo_mantenimiento_mensual": 200.00,
                "costo_operacion_hora": 15.00
            }
        ]
        
        for maq_data in maquinas_datos:
            maquina_existe = db.query(Maquinaria).filter(Maquinaria.codigo == maq_data["codigo"]).first()
            if not maquina_existe:
                maquina = Maquinaria(
                    **maq_data,
                    activa=True,
                    fecha_adquisicion=datetime.now() - timedelta(days=365)
                )
                db.add(maquina)
        
        db.commit()
        print("✓ Máquinas creadas exitosamente")
        
        # Crear procesos productivos de ejemplo
        procesos_datos = [
            {
                "nombre": "Corte de material",
                "descripcion": "Corte inicial de láminas de acero",
                "orden": 1,
                "tipo": "Corte",
                "tiempo_estimado_horas": 2.0,
                "maquinaria_requerida": "Cizalla, Oxicorte",
                "personal_requerido": 2,
                "materiales_utilizados": "Acero 1.2mm",
                "criterios_aceptacion": "Tolerancia ±2mm"
            },
            {
                "nombre": "Doblado y conformado",
                "descripcion": "Doblado de perfiles según molde",
                "orden": 2,
                "tipo": "Conformado",
                "tiempo_estimado_horas": 3.0,
                "maquinaria_requerida": "Prensa plegadora, Moldes",
                "personal_requerido": 2,
                "materiales_utilizados": "Acero doblado",
                "criterios_aceptacion": "Ángulos correctos"
            },
            {
                "nombre": "Soldadura",
                "descripcion": "Unión de componentes por soldadura",
                "orden": 3,
                "tipo": "Soldadura",
                "tiempo_estimado_horas": 4.0,
                "maquinaria_requerida": "Soldadora MIG, Electrodos",
                "personal_requerido": 1,
                "materiales_utilizados": "Electrodos, Gas",
                "criterios_aceptacion": "Soldadura continua sin grietas"
            },
            {
                "nombre": "Limpieza y preparación",
                "descripcion": "Limpieza de rebabas y óxido",
                "orden": 4,
                "tipo": "Acabado",
                "tiempo_estimado_horas": 1.5,
                "maquinaria_requerida": "Cepillo rotativo, Amoladoras",
                "personal_requerido": 1,
                "materiales_utilizados": "Discos abrasivos",
                "criterios_aceptacion": "Superficie lisa"
            },
            {
                "nombre": "Pintura y revestimiento",
                "descripcion": "Aplicación de pintura y protectores",
                "orden": 5,
                "tipo": "Pintura",
                "tiempo_estimado_horas": 2.0,
                "maquinaria_requerida": "Pistola de pintura, Cabina",
                "personal_requerido": 1,
                "materiales_utilizados": "Pintura, Thinner",
                "criterios_aceptacion": "Acabado uniforme"
            },
            {
                "nombre": "Control de calidad",
                "descripcion": "Inspección final de calidad",
                "orden": 6,
                "tipo": "Control",
                "tiempo_estimado_horas": 1.0,
                "maquinaria_requerida": "Herramientas de medición",
                "personal_requerido": 1,
                "materiales_utilizados": "Documentación",
                "criterios_aceptacion": "100% cumplimiento de especificaciones"
            }
        ]
        
        for proc_data in procesos_datos:
            proceso_existe = db.query(ProcesoProductivo).filter(ProcesoProductivo.nombre == proc_data["nombre"]).first()
            if not proceso_existe:
                proceso = ProcesoProductivo(**proc_data, activo=1)
                db.add(proceso)
        
        db.commit()
        print("✓ Procesos productivos creados exitosamente")
        
        print("\n" + "="*50)
        print("BASE DE DATOS INICIALIZADA CORRECTAMENTE")
        print("="*50)
        print("\nDatos de ejemplo creados:")
        print("- 3 usuarios de prueba")
        print("- 4 máquinas disponibles")
        print("- 6 procesos productivos")
        print("\nCredenciales de prueba:")
        print("  Email: admin@carrocerias.com / Contraseña: admin123")
        print("  Email: juan@carrocerias.com / Contraseña: juan123")
        print("  Email: maria@carrocerias.com / Contraseña: maria123")
        print("\nPuedes iniciar el servidor con: python -m uvicorn app.main:app --reload")
        print("="*50)
        
    except Exception as e:
        db.rollback()
        print(f"✗ Error al inicializar BD: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    init_database()
