#!/usr/bin/env python3
"""Insertar procesos de carrocería"""
from app.database import SessionLocal
from app.models.proceso import ProcesoProductivo

def seed_procesos():
    db = SessionLocal()
    
    procesos = [
        {
            "nombre": "Recepción de Madera",
            "descripcion": "Se recibe, selecciona y verifica la calidad de la madera antes del uso.",
            "orden": 1,
            "tipo": "Control",
            "tiempo_estimado_horas": 1.0,
            "maquinaria_requerida": "Inspección",
            "personal_requerido": 2,
            "materiales_utilizados": "Madera",
            "criterios_aceptacion": "Calidad verificada"
        },
        {
            "nombre": "Corte en Sierra Circular",
            "descripcion": "Las tablas se cortan según las medidas requeridas para cada parte de la carrocería.",
            "orden": 2,
            "tipo": "Corte",
            "tiempo_estimado_horas": 2.0,
            "maquinaria_requerida": "Sierra Circular",
            "personal_requerido": 2,
            "materiales_utilizados": "Madera, Discos de corte",
            "criterios_aceptacion": "Medidas exactas"
        },
        {
            "nombre": "Perfilado en Garlopa",
            "descripcion": "Se suavizan, emparejan y perfilan las piezas para obtener bordes uniformes.",
            "orden": 3,
            "tipo": "Conformado",
            "tiempo_estimado_horas": 1.5,
            "maquinaria_requerida": "Garlopa",
            "personal_requerido": 1,
            "materiales_utilizados": "Madera",
            "criterios_aceptacion": "Bordes uniformes"
        },
        {
            "nombre": "Armado de Estructura",
            "descripcion": "Se ensambla el esqueleto principal que dará forma y soporte a la carrocería.",
            "orden": 4,
            "tipo": "Conformado",
            "tiempo_estimado_horas": 3.0,
            "maquinaria_requerida": "Prensa, Ensamblador",
            "personal_requerido": 3,
            "materiales_utilizados": "Madera, Pegamento, Pernos",
            "criterios_aceptacion": "Estructura sólida"
        },
        {
            "nombre": "Entablado",
            "descripcion": "Se colocan las tablas que conforman las paredes, piso y paneles de la carrocería.",
            "orden": 5,
            "tipo": "Conformado",
            "tiempo_estimado_horas": 2.0,
            "maquinaria_requerida": "Fijación",
            "personal_requerido": 2,
            "materiales_utilizados": "Tablas, Clavos, Tornillos",
            "criterios_aceptacion": "Paneles alineados"
        },
        {
            "nombre": "Lijado y Pintado",
            "descripcion": "Se realiza el lijado completo y la aplicación de pintura o protector.",
            "orden": 6,
            "tipo": "Pintura",
            "tiempo_estimado_horas": 2.5,
            "maquinaria_requerida": "Pistola de Pintura, Cabina",
            "personal_requerido": 2,
            "materiales_utilizados": "Pintura, Thinner, Lija",
            "criterios_aceptacion": "Acabado uniforme"
        },
        {
            "nombre": "Diseño Final",
            "descripcion": "Se agregan detalles personalizados, como figuras, letras, dibujos o acabados especiales.",
            "orden": 7,
            "tipo": "Acabado",
            "tiempo_estimado_horas": 1.5,
            "maquinaria_requerida": "Herramientas Artesanales",
            "personal_requerido": 1,
            "materiales_utilizados": "Pinturas especiales, Decalcomanías",
            "criterios_aceptacion": "Diseño personalizado"
        },
        {
            "nombre": "Producto Terminado",
            "descripcion": "La carrocería queda lista para entrega o montaje.",
            "orden": 8,
            "tipo": "Control",
            "tiempo_estimado_horas": 1.0,
            "maquinaria_requerida": "Inspección Final",
            "personal_requerido": 1,
            "materiales_utilizados": "Documentación",
            "criterios_aceptacion": "100% cumplimiento"
        }
    ]
    
    try:
        for p_data in procesos:
            # Verificar si proceso existe
            existe = db.query(ProcesoProductivo).filter(
                ProcesoProductivo.nombre == p_data["nombre"]
            ).first()
            
            if not existe:
                proceso = ProcesoProductivo(**p_data, activo=1)
                db.add(proceso)
                print(f"✓ {p_data['nombre']}")
        
        db.commit()
        print(f"\n✓ {len(procesos)} procesos de carrocería insertados")
    except Exception as e:
        db.rollback()
        print(f"✗ Error: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_procesos()
