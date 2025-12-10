async function cargarCronogramas() {
    try {
        const res = await fetch('/api/cronogramas/');
        if (res.ok) {
            const datos = await res.json();
            const tbody = document.getElementById('tabla');
            tbody.innerHTML = '';

            datos.forEach(c => {
                const inicio = new Date(c.fecha_inicio);
                const fin = new Date(c.fecha_fin_planificada);
                const dias = Math.ceil((fin - inicio) / (1000 * 60 * 60 * 24));

                // Color según estado
                const colores = {
                    'pendiente': '#f59e0b',
                    'en_progreso': '#3b82f6',
                    'completado': '#10b981'
                };
                const color = colores[c.estado] || '#6b7280';

                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${c.nombre || c.id}</td>
                    <td>${c.descripcion || 'N/A'}</td>
                    <td>${new Date(c.fecha_inicio).toLocaleDateString('es-ES')}</td>
                    <td>${new Date(c.fecha_fin_planificada).toLocaleDateString('es-ES')}</td>
                    <td>${dias} días</td>
                    <td><span style="background: ${color}; color: white; padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.85rem;">${c.estado}</span></td>
                    <td class="table-actions">
                        <button class="btn btn-sm btn-warning" onclick="editarCronograma(${c.id})">✏️ Editar</button>
                        <button class="btn btn-sm btn-danger" onclick="eliminarCronograma(${c.id})">🗑️ Eliminar</button>
                    </td>
                `;
                tbody.appendChild(row);
            });
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

function abrirFormulario() {
    document.getElementById('forma').reset();
    abrirModal('modal');
}

document.getElementById('forma')?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const descripcion = document.getElementById('descripcion').value.trim();
    const fechaInicio = document.getElementById('inicio').value;
    const fechaFin = document.getElementById('fin').value;
    const estado = document.getElementById('estado').value;

    // Validar solo descripción como requerida
    if (!descripcion) {
        alert('Por favor completa la descripción');
        return;
    }

    // Si ambas fechas están presentes, validar que fin > inicio
    if (fechaInicio && fechaFin) {
        const inicio = new Date(fechaInicio);
        const fin = new Date(fechaFin);

        if (fin <= inicio) {
            alert('La fecha fin debe ser posterior a la fecha inicio');
            return;
        }
    }

    const datos = {
        descripcion: descripcion,
        estado: estado
    };
    
    // Agregar fechas solo si están presentes
    if (fechaInicio) {
        datos.fecha_inicio = fechaInicio;
    }
    if (fechaFin) {
        datos.fecha_fin_planificada = fechaFin;
    }

    console.log('Enviando datos:', JSON.stringify(datos, null, 2));

    try {
        const res = await fetch('/api/cronogramas/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });

        console.log('Status:', res.status);
        const responseData = await res.json();
        console.log('Response:', responseData);

        if (res.ok) {
            alert('Cronograma creado exitosamente');
            document.getElementById('forma').reset();
            cerrarModal('modal');
            cargarCronogramas();
        } else {
            alert('Error: ' + (responseData.detail || 'No se pudo crear el cronograma'));
        }
    } catch (error) {
        alert('Error de conexión: ' + error.message);
        console.error(error);
    }
});

async function editarCronograma(id) {
    try {
        const res = await fetch(`/api/cronogramas/${id}`);
        if (!res.ok) {
            alert('Error al obtener cronograma');
            return;
        }

        const c = await res.json();

        // Rellenar formulario
        document.getElementById('descripcion').value = c.descripcion || '';
        document.getElementById('inicio').value = new Date(c.fecha_inicio).toISOString().split('T')[0];
        document.getElementById('fin').value = new Date(c.fecha_fin_planificada).toISOString().split('T')[0];
        document.getElementById('estado').value = c.estado || 'pendiente';

        // Cambiar título del modal
        document.querySelector('.modal-title').textContent = 'Editar Cronograma';

        // Cambiar función del botón guardar
        const forma = document.getElementById('forma');
        forma.onsubmit = async (e) => {
            e.preventDefault();
            
            const datos = {
                descripcion: document.getElementById('descripcion').value,
                fecha_inicio: document.getElementById('inicio').value,  // String YYYY-MM-DD
                fecha_fin_planificada: document.getElementById('fin').value,  // String YYYY-MM-DD
                estado: document.getElementById('estado').value
            };

            try {
                const resUpdate = await fetch(`/api/cronogramas/${id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(datos)
                });

                if (resUpdate.ok) {
                    alert('Cronograma actualizado exitosamente');
                    document.getElementById('forma').reset();
                    cerrarModal('modal');
                    document.querySelector('.modal-title').textContent = 'Nuevo Cronograma';
                    cargarCronogramas();
                } else {
                    alert('Error al actualizar');
                }
            } catch (error) {
                alert('Error: ' + error.message);
            }
        };

        abrirModal('modal');
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

async function eliminarCronograma(id) {
    if (!confirm('¿Eliminar cronograma?')) return;
    try {
        const res = await fetch(`/api/cronogramas/${id}`, { method: 'DELETE' });
        if (res.ok) {
            alert('Cronograma eliminado');
            cargarCronogramas();
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// Manejador del botón Cancelar para resetear el formulario
document.addEventListener('DOMContentLoaded', function () {
    const btnCancelar = document.querySelector('button[onclick="cerrarModal(\'modal\')"]');
    if (btnCancelar) {
        btnCancelar.addEventListener('click', function () {
            document.getElementById('forma').reset();
            document.querySelector('.modal-title').textContent = 'Nuevo Cronograma';
        });
    }
});

cargarCronogramas();
