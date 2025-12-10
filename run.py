#!/usr/bin/env python3
"""
Script universal para ejecutar el sistema en cualquier dispositivo
Windows, macOS, Linux

Uso:
    python run.py              # Iniciar servidor (puerto 8000)
    python run.py --port 8080  # Usar puerto diferente
    python run.py --help       # Ver opciones
"""

import os
import sys
import subprocess
import venv
import argparse
from pathlib import Path


class CarroceriasApp:
    def __init__(self, port=8000):
        self.port = port
        self.venv_dir = Path('venv')
        self.is_windows = sys.platform == 'win32'
        self.is_mac = sys.platform == 'darwin'
        self.is_linux = sys.platform.startswith('linux')
        
    def print_banner(self):
        print("\n" + "="*60)
        print("  SISTEMA DE GESTIÓN DE CARROCERÍAS v1.0")
        print("="*60 + "\n")
        
    def check_python(self):
        """Verificar versión de Python"""
        version = sys.version_info
        if version.major < 3 or (version.major == 3 and version.minor < 8):
            print("❌ ERROR: Python 3.8+ requerido")
            print(f"   Versión actual: {version.major}.{version.minor}")
            sys.exit(1)
        print(f"✓ Python {version.major}.{version.minor}.{version.micro} OK")
        
    def create_venv(self):
        """Crear entorno virtual si no existe"""
        if self.venv_dir.exists():
            print(f"✓ Entorno virtual ya existe")
            return
        
        print("⏳ Creando entorno virtual...")
        venv.create(str(self.venv_dir), with_pip=True)
        print(f"✓ Entorno virtual creado")
        
    def get_pip_command(self):
        """Obtener comando pip según SO"""
        if self.is_windows:
            return str(self.venv_dir / 'Scripts' / 'pip.exe')
        else:
            return str(self.venv_dir / 'bin' / 'pip')
    
    def get_python_command(self):
        """Obtener comando python según SO"""
        if self.is_windows:
            return str(self.venv_dir / 'Scripts' / 'python.exe')
        else:
            return str(self.venv_dir / 'bin' / 'python')
    
    def install_dependencies(self):
        """Instalar dependencias desde requirements.txt"""
        print("⏳ Verificando/instalando dependencias...")
        
        pip_cmd = self.get_pip_command()
        try:
            subprocess.run(
                [pip_cmd, 'install', '-r', 'requirements.txt', '-q'],
                check=True
            )
            print("✓ Dependencias instaladas")
        except subprocess.CalledProcessError as e:
            print(f"❌ Error instalando dependencias: {e}")
            sys.exit(1)
    
    def check_database(self):
        """Verificar si existe BD, si no inicializarla"""
        db_path = Path('carrocerias.db')
        
        if db_path.exists():
            size_kb = db_path.stat().st_size / 1024
            print(f"✓ Base de datos existe ({size_kb:.1f} KB)")
            return
        
        print("⏳ Inicializando base de datos...")
        python_cmd = self.get_python_command()
        
        try:
            subprocess.run([python_cmd, 'init_db.py'], check=True)
            print("✓ Base de datos creada")
        except subprocess.CalledProcessError:
            print("⚠ Advertencia: No se pudo inicializar BD automáticamente")
            print("  Ejecuta: python init_db.py")
    
    def start_server(self):
        """Iniciar servidor FastAPI"""
        python_cmd = self.get_python_command()
        
        print(f"\n{'='*60}")
        print(f"🚀 Iniciando servidor en puerto {self.port}...")
        print(f"{'='*60}")
        print(f"\n📱 Acceder a: http://localhost:{self.port}")
        print(f"📚 Documentación: http://localhost:{self.port}/docs")
        print(f"\n⌨️  Presiona CTRL+C para detener\n")
        
        try:
            subprocess.run([
                python_cmd, '-m', 'uvicorn',
                'app.main:app',
                '--reload',
                '--host', '0.0.0.0',
                '--port', str(self.port)
            ])
        except KeyboardInterrupt:
            print("\n\n✓ Servidor detenido")
        except Exception as e:
            print(f"❌ Error: {e}")
            sys.exit(1)
    
    def run(self):
        """Ejecutar todo el flujo"""
        self.print_banner()
        
        # Verificar requisitos
        print("📋 Verificando requisitos...")
        self.check_python()
        
        # Preparar entorno
        print("\n⚙️  Configurando entorno...")
        self.create_venv()
        self.install_dependencies()
        
        # Verificar BD
        print("\n📊 Verificando datos...")
        self.check_database()
        
        # Iniciar
        print()
        self.start_server()


def main():
    parser = argparse.ArgumentParser(
        description='Sistema de Gestión de Carrocerías',
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Ejemplos:
  python run.py                 # Iniciar en puerto 8000
  python run.py --port 8080     # Usar puerto diferente
  python run.py --host 192.168.1.100  # Escuchar en IP específica
        """
    )
    
    parser.add_argument(
        '--port',
        type=int,
        default=8000,
        help='Puerto para servidor (default: 8000)'
    )
    
    args = parser.parse_args()
    
    app = CarroceriasApp(port=args.port)
    app.run()


if __name__ == '__main__':
    main()
