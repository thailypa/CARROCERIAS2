#!/usr/bin/env python3
"""Insertar costos de prueba"""
from app.database import SessionLocal
from app.models.costos import Costos

def seed_costos():
    db = SessionLocal()
    
    costos_data = [
        {"categoria": "material", "descripcion": "Madera de roble", "costo_total": 450.00},
        {"categoria": "material", "descripcion": "Discos de corte", "costo_total": 120.00},
        {"categoria": "mano_obra", "descripcion": "Corte en sierra", "costo_total": 280.00},
        {"categoria": "mano_obra", "descripcion": "Ensamblaje", "costo_total": 350.00},
        {"categoria": "mantenimiento", "descripcion": "Revisión de máquinas", "costo_total": 200.00},
        {"categoria": "operacion", "descripcion": "Energía eléctrica", "costo_total": 180.00},
    ]
    
    try:
        for dato in costos_data:
            costo = Costos(**dato)
            db.add(costo)
        
        db.commit()
        print(f"✓ {len(costos_data)} costos insertados")
        
        # Verificar
        total = db.query(Costos).count()
        print(f"✓ Total de costos en BD: {total}")
        
    except Exception as e:
        db.rollback()
        print(f"✗ Error: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_costos()
