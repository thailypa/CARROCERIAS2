# INICIO RÁPIDO - Sistema de Carrocerías

## Requisito Único: Python 3.8+

Verifica que tengas Python:
```
python --version
python3 --version
```

Si no tienes Python → https://www.python.org/downloads/

---

## OPCIÓN 1: La Forma Más Fácil (WINDOWS, MAC, LINUX)

Abre terminal/CMD en la carpeta del proyecto y ejecuta:

```bash
python run.py
```

✅ Automáticamente:
- Verifica requisitos
- Crea entorno virtual
- Instala dependencias  
- Inicializa BD
- Inicia servidor

**Luego abre:** http://localhost:8000

---

## OPCIÓN 2: Doble Clic (SOLO WINDOWS)

Haz doble clic en `run.bat`

---

## OPCIÓN 3: Terminal (MAC/LINUX)

```bash
chmod +x run.sh
./run.sh
```

---

## Si Tienes Problemas

### "Python not found"
Descarga desde https://www.python.org/downloads/
(Marca "Add Python to PATH")

### "Puerto en uso"
```bash
python run.py --port 8080
```

### Reiniciar BD
```bash
python init_db.py
```

---

## Después de Iniciar

| URL | Qué es |
|-----|--------|
| http://localhost:8000 | 🌐 Aplicación |
| http://localhost:8000/docs | 📚 Documentación API |

---

## Acceso Remoto (Misma Red)

Si quieres acceder desde otra PC:

1. Obtén tu IP:
   - Windows: `ipconfig` → busca IPv4
   - Mac/Linux: `ifconfig` → busca inet

2. Desde otra PC:
   ```
   http://192.168.x.x:8000
   ```

---

## Para Más Detalles

- Leer `PORTABILIDAD.md` (guía completa)
- Leer `README.md` (descripción del proyecto)
- Leer `SETUP.md` (instalación avanzada)

---

**Eso es todo. Disfruta! 🚀**
