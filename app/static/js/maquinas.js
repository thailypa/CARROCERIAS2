let maquinas = [];

async function cargarMaquinas() {
    try {
        const res = await fetch('/api/maquinaria/');
        if (!res.ok) throw new Error('Error');
        maquinas = await res.json();
        mostrarMaquinas(maquinas);
    } catch (error) {
        console.error('Error:', error);
    }
}

function mostrarMaquinas(datos) {
    const tbody = document.getElementById('tablaMaquinas');
    tbody.innerHTML = '';

    datos.forEach(m => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${m.codigo || 'N/A'}</td>
            <td>${m.nombre}</td>
            <td>${m.tipo || 'N/A'}</td>
            <td>${m.marca || 'N/A'}</td>
            <td><span style="background: ${m.activa ? 'var(--success)' : 'var(--danger)'}; color: white; padding: 0.25rem 0.75rem; border-radius: 20px; font-size: 0.875rem;">${m.activa ? 'Activa' : 'Inactiva'}</span></td>
            <td>${formatearDinero(m.costo_adquisicion || 0)}</td>
             <td class="table-actions">
                 <button class="btn btn-sm btn-primary" onclick="abrirFormularioMaquina(${m.id})">✏️ Editar</button>
                <button class="btn btn-sm btn-danger" onclick="eliminarMaquina(${m.id})">🗑️ Eliminar</button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function abrirFormularioMaquina(id = null) {
    document.getElementById('formMaquina').reset();
    const titulo = document.querySelector('#modalMaquina .modal-title');
    
    if (id) {
        titulo.textContent = 'Editar Máquina';
        const maquina = maquinas.find(m => m.id === id);
        if (maquina) {
            document.getElementById('codigo').value = maquina.codigo || '';
            document.getElementById('nombre').value = maquina.nombre || '';
            document.getElementById('tipo').value = maquina.tipo || '';
            document.getElementById('marca').value = maquina.marca || '';
            document.getElementById('modelo').value = maquina.modelo || '';
            document.getElementById('potencia').value = maquina.potencia || '';
            document.getElementById('costoAdquisicion').value = maquina.costo_adquisicion || 0;
            document.getElementById('formMaquina').dataset.maquinaId = id;
        }
    } else {
        titulo.textContent = 'Nueva Máquina';
        delete document.getElementById('formMaquina').dataset.maquinaId;
    }
    abrirModal('modalMaquina');
}

document.getElementById('formMaquina')?.addEventListener('submit', async (e) => {
    e.preventDefault();

    const maquinaId = document.getElementById('formMaquina').dataset.maquinaId;
    const datos = {
        codigo: document.getElementById('codigo').value,
        nombre: document.getElementById('nombre').value,
        tipo: document.getElementById('tipo').value,
        marca: document.getElementById('marca').value,
        modelo: document.getElementById('modelo').value,
        potencia: document.getElementById('potencia').value,
        costo_adquisicion: parseFloat(document.getElementById('costoAdquisicion').value),
        activa: true
    };

    try {
        const url = maquinaId ? `/api/maquinaria/${maquinaId}` : '/api/maquinaria/';
        const method = maquinaId ? 'PUT' : 'POST';
        
        const res = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });

        if (res.ok) {
            const mensaje = maquinaId ? 'Máquina actualizada exitosamente' : 'Máquina creada exitosamente';
            mostrarAlerta(mensaje, 'success');
            cerrarModal('modalMaquina');
            cargarMaquinas();
        } else {
            const error = await res.json();
            mostrarAlerta('Error: ' + (error.detail || 'Error en la operación'), 'danger');
        }
    } catch (error) {
        mostrarAlerta('Error: ' + error.message, 'danger');
    }
});

async function eliminarMaquina(id) {
    if (!confirm('¿Eliminar esta máquina?')) return;
    try {
        const res = await fetch(`/api/maquinaria/${id}`, { method: 'DELETE' });
        if (res.ok) {
            mostrarAlerta('Máquina eliminada', 'success');
            cargarMaquinas();
        }
    } catch (error) {
        mostrarAlerta('Error: ' + error.message, 'danger');
    }
}

document.getElementById('filtroNombre')?.addEventListener('input', () => filtrar());
document.getElementById('filtroTipo')?.addEventListener('change', () => filtrar());

function filtrar() {
    const nombre = document.getElementById('filtroNombre').value.toLowerCase();
    const tipo = document.getElementById('filtroTipo').value;

    const filtrados = maquinas.filter(m => {
        const coincidenNombre = !nombre || (m.nombre && m.nombre.toLowerCase().includes(nombre));
        const coincidenTipo = !tipo || m.tipo === tipo;
        return coincidenNombre && coincidenTipo;
    });

    mostrarMaquinas(filtrados);
}

cargarMaquinas();
