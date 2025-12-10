let procesos = [];

async function cargarProcesos() {
    try {
        const res = await fetch('/api/procesos/');
        if (!res.ok) throw new Error('Error');
        procesos = await res.json();
        procesos.sort((a, b) => a.orden - b.orden);
        mostrarDiagrama();
        mostrarProcesos();
    } catch (error) {
        console.error('Error:', error);
    }
}

function mostrarDiagrama() {
    const contenedor = document.getElementById('diagramaProcesos');
    contenedor.innerHTML = '';

    procesos.forEach((p) => {
        const card = document.createElement('div');
        card.className = 'proceso-card';
        card.innerHTML = `
            <div class="proceso-numero">${p.orden}</div>
            <div class="proceso-nombre">${p.nombre}</div>
            <div class="proceso-descripcion">${p.descripcion || 'Sin descripción'}</div>
        `;
        contenedor.appendChild(card);
    });
}

function mostrarProcesos() {
    const tbody = document.getElementById('tablaProcesos');
    tbody.innerHTML = '';

    procesos.forEach(p => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${p.orden}</td>
            <td>${p.nombre}</td>
            <td>${p.tipo || 'N/A'}</td>
            <td>${p.tiempo_estimado_horas || 0}</td>
            <td>${p.personal_requerido || 0}</td>
            <td>${p.maquinaria_requerida || 'N/A'}</td>
            <td class="table-actions">
                <button class="btn btn-sm btn-primary" onclick="editarProceso(${p.id})">✏️ Editar</button>
                <button class="btn btn-sm btn-danger" onclick="eliminarProceso(${p.id})">🗑️ Eliminar</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

let procesoEnEdicion = null;

function abrirFormularioProceso() {
    procesoEnEdicion = null;
    document.getElementById('formProceso').reset();
    document.querySelector('.modal-title').textContent = 'Nuevo Proceso';
    document.querySelector('.btn-primary[type="submit"]').textContent = 'Guardar Proceso';
    abrirModal('modalProceso');
}

async function editarProceso(id) {
    const proceso = procesos.find(p => p.id === id);
    if (!proceso) return;

    procesoEnEdicion = id;
    document.getElementById('orden').value = proceso.orden;
    document.getElementById('nombre').value = proceso.nombre;
    document.getElementById('tipo').value = proceso.tipo || '';
    document.getElementById('duracion').value = proceso.tiempo_estimado_horas || '';
    document.getElementById('descripcion').value = proceso.descripcion || '';
    document.getElementById('maquinaria').value = proceso.maquinaria_requerida || '';
    document.getElementById('personal').value = proceso.personal_requerido || 1;
    document.getElementById('materiales').value = proceso.materiales_utilizados || '';
    document.getElementById('criterios').value = proceso.criterios_aceptacion || '';

    document.querySelector('.modal-title').textContent = 'Editar Proceso';
    document.querySelector('.btn-primary[type="submit"]').textContent = 'Actualizar Proceso';
    abrirModal('modalProceso');
}

document.getElementById('formProceso')?.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Validar campos requeridos
    const nombre = document.getElementById('nombre').value.trim();
    const orden = document.getElementById('orden').value;
    const tipo = document.getElementById('tipo').value;
    const duracion = document.getElementById('duracion').value;

    if (!nombre) {
        mostrarAlerta('El nombre del proceso es obligatorio', 'warning');
        return;
    }
    if (!orden) {
        mostrarAlerta('El orden es obligatorio', 'warning');
        return;
    }
    if (!tipo) {
        mostrarAlerta('El tipo es obligatorio', 'warning');
        return;
    }
    if (!duracion) {
        mostrarAlerta('La duración es obligatoria', 'warning');
        return;
    }

    const datos = {
        nombre: nombre,
        descripcion: document.getElementById('descripcion').value.trim(),
        orden: parseInt(orden),
        tipo: tipo,
        tiempo_estimado_horas: parseFloat(duracion),
        maquinaria_requerida: document.getElementById('maquinaria').value.trim() || null,
        personal_requerido: parseInt(document.getElementById('personal').value || 1),
        materiales_utilizados: document.getElementById('materiales').value.trim() || null,
        criterios_aceptacion: document.getElementById('criterios').value.trim() || null
    };

    try {
        const url = procesoEnEdicion ? `/api/procesos/${procesoEnEdicion}` : '/api/procesos/';
        const metodo = procesoEnEdicion ? 'PUT' : 'POST';

        const res = await fetch(url, {
            method: metodo,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });

        const respuesta = await res.json();

        if (res.ok) {
            const mensaje = procesoEnEdicion ? 'Proceso actualizado exitosamente' : 'Proceso creado exitosamente';
            mostrarAlerta(mensaje, 'success');
            cerrarModal('modalProceso');
            cargarProcesos();
        } else {
            mostrarAlerta('Error: ' + (respuesta.detail || 'Error al guardar proceso'), 'danger');
        }
    } catch (error) {
        mostrarAlerta('Error: ' + error.message, 'danger');
    }
});

async function eliminarProceso(id) {
    if (!confirm('¿Eliminar este proceso?')) return;
    try {
        const res = await fetch(`/api/procesos/${id}`, { method: 'DELETE' });
        if (res.ok) {
            mostrarAlerta('Proceso eliminado', 'success');
            cargarProcesos();
        }
    } catch (error) {
        mostrarAlerta('Error: ' + error.message, 'danger');
    }
}

cargarProcesos();
