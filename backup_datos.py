#!/usr/bin/env python3
"""
Script para exportar todos los datos de la BD a JSON
Ejecutar: python backup_datos.py
"""

import sqlite3
import json
from datetime import datetime

def backup_database():
    conn = sqlite3.connect('carrocerias.db')
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    backup = {}
    
    # Obtener todas las tablas
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
    tables = cursor.fetchall()
    
    for table in tables:
        table_name = table[0]
        cursor.execute(f'SELECT * FROM {table_name}')
        rows = cursor.fetchall()
        backup[table_name] = [dict(row) for row in rows]
        print(f'[OK] {table_name}: {len(rows)} registros')
    
    conn.close()
    
    # Guardar JSON con timestamp
    timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
    filename = f'backup_datos_{timestamp}.json'
    
    with open(filename, 'w', encoding='utf-8') as f:
        json.dump(backup, f, indent=2, default=str)
    
    print(f'\n[OK] Backup guardado: {filename}')
    return filename

if __name__ == '__main__':
    backup_database()
