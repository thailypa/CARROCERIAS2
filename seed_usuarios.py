#!/usr/bin/env python
from sqlalchemy.orm import Session
from app.database import SessionLocal, engine, Base
from app.models.usuario import Usuario
from app.core.security import get_password_hash

def seed_usuarios():
    # Crear tablas
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    
    try:
        # Verificar si ya existen usuarios
        count = db.query(Usuario).count()
        if count > 0:
            print(f"Ya existen {count} usuarios. Saltando seed.")
            return
        
        # Crear usuarios de prueba
        usuarios = [
            Usuario(
                nombre="Administrador",
                email="admin@carrocerias.com",
                password=get_password_hash("admin123"),
                rol="admin",
                activo=True
            ),
            Usuario(
                nombre="Juan García",
                email="juan@carrocerias.com",
                password=get_password_hash("juan123"),
                rol="usuario",
                activo=True
            ),
            Usuario(
                nombre="María López",
                email="maria@carrocerias.com",
                password=get_password_hash("maria123"),
                rol="usuario",
                activo=True
            )
        ]
        
        db.add_all(usuarios)
        db.commit()
        
        print("Usuarios de prueba creados:")
        for u in usuarios:
            print(f"  - {u.email} ({u.rol})")
        
    except Exception as e:
        db.rollback()
        print(f"Error: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_usuarios()
