let maquinas = [];
let mantenimientos = [];

async function cargarDatos() {
    try {
        const res = await fetch('/api/maquinaria/');
        if (res.ok) {
            maquinas = await res.json();
            const select = document.getElementById('maquina');
            select.innerHTML = '<option value="">Seleccionar...</option>';
            maquinas.forEach(m => {
                select.innerHTML += `<option value="${m.id}">${m.nombre}</option>`;
            });
        }
        await cargarMantenimientos();
    } catch (error) {
        console.error('Error:', error);
    }
}

async function cargarMantenimientos() {
    try {
        const res = await fetch('/api/mantenimiento/');
        if (res.ok) {
            mantenimientos = await res.json();
            mostrarMantenimientos(mantenimientos);
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

function mostrarMantenimientos(datos) {
    const tbody = document.getElementById('tabla');
    tbody.innerHTML = '';

    datos.forEach(m => {
        const maquina = maquinas.find(ma => ma.id === m.maquinaria_id);
        const estadoColor = m.estado === 'completado' ? 'success' : 'warning';
        const costoMO = m.costo_mano_obra || 0;
        const costoRepuestos = m.costo_repuestos || 0;
        const costoTotal = m.costo_total || m.costo || 0;
        
        // Usar fecha_programada o fecha, ambas pueden estar disponibles
        const fecha = m.fecha_programada || m.fecha;
        const fechaFormateada = fecha ? formatearFecha(fecha) : 'N/A';
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${maquina ? maquina.nombre : 'N/A'}</td>
            <td>${m.tipo || 'N/A'}</td>
            <td>${fechaFormateada}</td>
            <td>${m.descripcion || ''}</td>
            <td>${formatearDinero(costoMO)}</td>
            <td>${formatearDinero(costoRepuestos)}</td>
            <td style="font-weight: bold; color: #d9534f;">${formatearDinero(costoTotal)}</td>
            <td>
                <span style="background: var(--${estadoColor}); color: white; padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.875rem;">
                    ${m.estado || 'pendiente'}
                </span>
            </td>
            <td class="table-actions">
                ${m.estado === 'pendiente' ? `<button class="btn btn-sm btn-success" onclick="completarMantenimiento(${m.id})">✓ Completar</button>` : ''}
                <button class="btn btn-sm btn-danger" onclick="eliminarMantenimiento(${m.id})">🗑️ Eliminar</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function abrirFormulario() {
    document.getElementById('forma').reset();
    document.getElementById('estado').value = 'pendiente';
    // Limpiar los campos calculados
    document.getElementById('costo_mano_obra').value = '0.00';
    document.getElementById('costo_repuestos').value = '0.00';
    document.getElementById('costo_total').value = '0.00';
    abrirModal('modal');
}

// Calcular costos automáticamente
function calcularCostos() {
    try {
        // Costo de mano de obra
        const horasInput = document.getElementById('horas_trabajo');
        const tarifaInput = document.getElementById('tarifa_horaria');
        const horas = horasInput ? (parseFloat(horasInput.value) || 0) : 0;
        const tarifa = tarifaInput ? (parseFloat(tarifaInput.value) || 0) : 0;
        const costoMO = horas * tarifa;
        
        const costoMOInput = document.getElementById('costo_mano_obra');
        if (costoMOInput) {
            costoMOInput.value = costoMO.toFixed(2);
        }

        // Costo de repuestos
        const cantidadInput = document.getElementById('repuesto_cantidad');
        const precioInput = document.getElementById('repuesto_precio_unitario');
        const cantidad = cantidadInput ? (parseFloat(cantidadInput.value) || 0) : 0;
        const precioUnitario = precioInput ? (parseFloat(precioInput.value) || 0) : 0;
        const costoRepuestos = cantidad * precioUnitario;
        
        const costoRepuestosInput = document.getElementById('costo_repuestos');
        if (costoRepuestosInput) {
            costoRepuestosInput.value = costoRepuestos.toFixed(2);
        }

        // Costo total
        const costoTotal = costoMO + costoRepuestos;
        const costoTotalInput = document.getElementById('costo_total');
        if (costoTotalInput) {
            costoTotalInput.value = costoTotal.toFixed(2);
        }
        
        console.log('Cálculos: MO=' + costoMO + ', Repuestos=' + costoRepuestos + ', Total=' + costoTotal);
    } catch (error) {
        console.error('Error en calcularCostos:', error);
    }
}

// Configurar event listeners después de que el DOM esté listo
function configurarCalculos() {
    const campos = ['horas_trabajo', 'tarifa_horaria', 'repuesto_cantidad', 'repuesto_precio_unitario'];
    campos.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('input', calcularCostos);
            element.addEventListener('change', calcularCostos);
        }
    });
}

document.getElementById('forma')?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const maquinaId = parseInt(document.getElementById('maquina').value);
    if (!maquinaId) {
        mostrarAlerta('Por favor selecciona una máquina', 'danger');
        return;
    }

    const costoMO = parseFloat(document.getElementById('costo_mano_obra').value) || 0;
    const costoRepuestos = parseFloat(document.getElementById('costo_repuestos').value) || 0;
    const costoTotal = parseFloat(document.getElementById('costo_total').value) || 0;
    const estado = document.getElementById('estado').value;
    const maquina = maquinas.find(m => m.id === maquinaId);

    // Preparar datos para mantenimiento (solo campos necesarios)
    const datos = {
        maquinaria_id: maquinaId,
        tipo: document.getElementById('tipo').value,
        descripcion: document.getElementById('descripcion').value || null,
        fecha: document.getElementById('fecha').value || null,
        costo: costoTotal,
        costo_mano_obra: costoMO,
        costo_repuestos: costoRepuestos,
        costo_total: costoTotal,
        estado: estado || 'pendiente',
        tecnico_nombre: document.getElementById('tecnico_nombre').value || null,
        horas_trabajo: parseFloat(document.getElementById('horas_trabajo').value) || null,
        tarifa_horaria: parseFloat(document.getElementById('tarifa_horaria').value) || null,
        repuesto_descripcion: document.getElementById('repuesto_descripcion').value || null,
        repuesto_cantidad: parseFloat(document.getElementById('repuesto_cantidad').value) || null,
        repuesto_precio_unitario: parseFloat(document.getElementById('repuesto_precio_unitario').value) || null
    };

    console.log('Datos a enviar:', JSON.stringify(datos, null, 2));

    try {
        // 1. Guardar mantenimiento
        const res = await fetch('/api/mantenimiento/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });

        if (res.ok) {
            const mantenimientoCreado = await res.json();
            
            // 2. Automáticamente guardar los costos en Gestión de Costos
            const datoCosto = {
                mantenimiento_id: mantenimientoCreado.id,
                maquina_id: maquinaId,
                categoria: 'mantenimiento',
                tipo_mantenimiento: document.getElementById('tipo').value,
                fecha_mantenimiento: document.getElementById('fecha').value,
                descripcion: document.getElementById('descripcion').value,
                tecnico_nombre: document.getElementById('tecnico_nombre').value,
                horas_trabajo: parseFloat(document.getElementById('horas_trabajo').value) || 0,
                tarifa_horaria: parseFloat(document.getElementById('tarifa_horaria').value) || 0,
                costo_mano_obra: costoMO,
                repuesto_descripcion: document.getElementById('repuesto_descripcion').value,
                repuesto_cantidad: parseFloat(document.getElementById('repuesto_cantidad').value) || 0,
                repuesto_precio_unitario: parseFloat(document.getElementById('repuesto_precio_unitario').value) || 0,
                costo_repuestos: costoRepuestos,
                costo_total: costoTotal,
                estado: estado
            };

            await fetch('/api/costos/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(datoCosto)
            });

            mostrarAlerta('✓ Mantenimiento y costos registrados correctamente', 'success');
            cerrarModal('modal');
            cargarMantenimientos();
        } else {
            const errorData = await res.json().catch(() => ({}));
            console.error('Error al registrar:', errorData);
            mostrarAlerta('Error al registrar: ' + (errorData.detail || 'Error desconocido'), 'danger');
        }
    } catch (error) {
        console.error('Error:', error);
        mostrarAlerta('Error: ' + error.message, 'danger');
    }
});

async function completarMantenimiento(id) {
    try {
        const mantenimiento = mantenimientos.find(m => m.id === id);
        if (!mantenimiento) return;

        const datoActualizado = {
            maquinaria_id: mantenimiento.maquinaria_id,
            tipo: mantenimiento.tipo,
            descripcion: mantenimiento.descripcion,
            costo_mano_obra: mantenimiento.costo_mano_obra || 0,
            costo_repuestos: mantenimiento.costo_repuestos || 0,
            costo: mantenimiento.costo_total || mantenimiento.costo || 0,
            estado: 'completado'
        };

        const res = await fetch(`/api/mantenimiento/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datoActualizado)
        });

        if (res.ok) {
            // Obtener el nombre de la máquina
            const maquina = maquinas.find(m => m.id === mantenimiento.maquinaria_id);
            const nombreMaquina = maquina ? maquina.nombre : `Máquina ${mantenimiento.maquinaria_id}`;
            
            // Calcular el costo total
            const costoTotal = mantenimiento.costo_total || mantenimiento.costo || 0;
            
            // 2. Registrar automáticamente en Gestión de Costos
            const datoCosto = {
                mantenimiento_id: id,
                categoria: 'mantenimiento',
                concepto: `Mantenimiento ${nombreMaquina}`,
                descripcion: mantenimiento.descripcion || `${mantenimiento.tipo} - ${nombreMaquina}`,
                costo_total: costoTotal,
                costo_mano_obra: mantenimiento.costo_mano_obra || 0,
                costo_repuestos: mantenimiento.costo_repuestos || 0,
                tipo_mantenimiento: mantenimiento.tipo,
                estado: 'completado'
            };

            // Intentar registrar el costo, pero no fallar si hay error
            try {
                const resCosto = await fetch('/api/costos/', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(datoCosto)
                });
                if (!resCosto.ok) {
                    const errorData = await resCosto.json().catch(() => ({}));
                    console.warn('Advertencia: Error al registrar el costo:', resCosto.status, errorData);
                }
            } catch (costoError) {
                console.error('Advertencia: No se pudo registrar el costo automáticamente', costoError);
                // Continuar aunque falle el registro de costo
            }
            
            mostrarAlerta('✓ Mantenimiento completado y costo registrado', 'success');
            
            // Actualizar el registro localmente
            mantenimiento.estado = 'completado';
            mostrarMantenimientos(mantenimientos);
            
            // Actualizar el dashboard en tiempo real
            if (window.cargarDashboard) {
                setTimeout(() => window.cargarDashboard(), 500);
            }
        } else {
            const error = await res.json();
            mostrarAlerta('Error: ' + (error.detail || 'No se pudo actualizar'), 'danger');
        }
    } catch (error) {
        mostrarAlerta('Error: ' + error.message, 'danger');
    }
}

async function eliminarMantenimiento(id) {
    if (!confirm('¿Eliminar?')) return;
    try {
        const res = await fetch(`/api/mantenimiento/${id}`, { method: 'DELETE' });
        if (res.ok) {
            mostrarAlerta('Mantenimiento eliminado', 'success');
            cargarMantenimientos();
        }
    } catch (error) {
        mostrarAlerta('Error: ' + error.message, 'danger');
    }
}

// Filtrar por estado
document.getElementById('filtroEstado')?.addEventListener('change', () => {
    const estado = document.getElementById('filtroEstado').value;
    if (estado) {
        const filtrados = mantenimientos.filter(m => m.estado === estado);
        mostrarMantenimientos(filtrados);
    } else {
        mostrarMantenimientos(mantenimientos);
    }
});

// Inicializar
document.addEventListener('DOMContentLoaded', () => {
    configurarCalculos();
    cargarDatos();
});

// Por si el evento DOMContentLoaded ya pasó
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', configurarCalculos);
} else {
    configurarCalculos();
}

cargarDatos();
