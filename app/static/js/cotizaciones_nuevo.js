async function cargarCotizaciones() {
    try {
        const res = await fetch('/api/cotizaciones/');
        if (!res.ok) throw new Error('Error cargando');
        
        const cotizaciones = await res.json();
        const tbody = document.getElementById('tabla');
        tbody.innerHTML = '';
        
        cotizaciones.forEach(c => {
            const row = document.createElement('tr');
            const estadoColor = {
                'pendiente': 'warning',
                'aprobada': 'success',
                'rechazada': 'danger'
            }[c.estado] || 'info';
            
            row.innerHTML = `
                <td>${c.numero}</td>
                <td>${c.cliente}</td>
                <td>${c.tipo_carroceria}</td>
                <td>S/ ${c.total.toFixed(2)}</td>
                <td>
                    <span class="badge badge-${estadoColor}">${c.estado}</span>
                    <div style="margin-top: 0.5rem; display: flex; gap: 0.25rem;">
                        ${c.estado === 'pendiente' ? `
                            <button class="btn btn-xs btn-success" onclick="cambiarEstado(${c.id}, 'aprobada')">✓</button>
                            <button class="btn btn-xs btn-danger" onclick="cambiarEstado(${c.id}, 'rechazada')">✗</button>
                        ` : ''}
                    </div>
                </td>
                <td>
                    <button class="btn btn-sm btn-info" onclick="editarCotizacion(${c.id})">✏️</button>
                    <button class="btn btn-sm btn-danger" onclick="eliminarCotizacion(${c.id})">🗑️</button>
                </td>
            `;
            tbody.appendChild(row);
        });
    } catch (error) {
        console.error('Error:', error);
    }
}

function abrirFormulario() {
    document.getElementById('forma').reset();
    document.getElementById('cotizacion_id').value = '';
    document.getElementById('modal').style.display = 'block';
}

function cerrarFormulario() {
    document.getElementById('modal').style.display = 'none';
}

document.getElementById('forma')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const cotizacion_id = document.getElementById('cotizacion_id').value;
    const numero = document.getElementById('numero').value;
    const cliente = document.getElementById('cliente').value;
    const tipo_carroceria = document.getElementById('tipo_carroceria').value;
    const costo_material = parseFloat(document.getElementById('costo_material').value) || 0;
    const costo_mano_obra = parseFloat(document.getElementById('costo_mano_obra').value) || 0;
    const otros_costos = parseFloat(document.getElementById('otros_costos').value) || 0;
    const estado = document.getElementById('estado').value;
    
    if (!numero || !cliente || !tipo_carroceria) {
        alert('Completa los campos requeridos');
        return;
    }
    
    const datos = {
        numero,
        cliente,
        email: document.getElementById('email').value || null,
        telefono: document.getElementById('telefono').value || null,
        tipo_carroceria,
        descripcion: document.getElementById('descripcion').value || null,
        material: document.getElementById('material').value || null,
        largo: parseFloat(document.getElementById('largo').value) || null,
        ancho: parseFloat(document.getElementById('ancho').value) || null,
        altura: parseFloat(document.getElementById('altura').value) || null,
        peso_estimado: parseFloat(document.getElementById('peso_estimado').value) || null,
        costo_material,
        costo_mano_obra,
        otros_costos,
        estado
    };
    
    try {
        const url = cotizacion_id ? `/api/cotizaciones/${cotizacion_id}` : '/api/cotizaciones/';
        const method = cotizacion_id ? 'PUT' : 'POST';
        
        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });
        
        if (res.ok) {
            alert('Cotización ' + (cotizacion_id ? 'actualizada' : 'creada'));
            cerrarFormulario();
            cargarCotizaciones();
        } else {
            const error = await res.json();
            alert('Error: ' + (error.detail || 'Desconocido'));
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
});

async function editarCotizacion(id) {
    try {
        const res = await fetch(`/api/cotizaciones/${id}`);
        if (!res.ok) throw new Error('Error cargando');
        
        const c = await res.json();
        
        document.getElementById('cotizacion_id').value = c.id;
        document.getElementById('numero').value = c.numero;
        document.getElementById('cliente').value = c.cliente;
        document.getElementById('email').value = c.email || '';
        document.getElementById('telefono').value = c.telefono || '';
        document.getElementById('tipo_carroceria').value = c.tipo_carroceria;
        document.getElementById('descripcion').value = c.descripcion || '';
        document.getElementById('material').value = c.material || '';
        document.getElementById('largo').value = c.largo || '';
        document.getElementById('ancho').value = c.ancho || '';
        document.getElementById('altura').value = c.altura || '';
        document.getElementById('peso_estimado').value = c.peso_estimado || '';
        document.getElementById('costo_material').value = c.costo_material || '';
        document.getElementById('costo_mano_obra').value = c.costo_mano_obra || '';
        document.getElementById('otros_costos').value = c.otros_costos || '';
        document.getElementById('estado').value = c.estado;
        
        document.getElementById('modal').style.display = 'block';
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

async function eliminarCotizacion(id) {
    if (!confirm('¿Eliminar cotización?')) return;
    
    try {
        const res = await fetch(`/api/cotizaciones/${id}`, { method: 'DELETE' });
        if (res.ok) {
            cargarCotizaciones();
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

async function cambiarEstado(id, nuevoEstado) {
    if (!confirm(`¿Cambiar a ${nuevoEstado}?`)) return;
    
    try {
        const res = await fetch(`/api/cotizaciones/${id}/estado/${nuevoEstado}`, {
            method: 'PATCH'
        });
        
        if (res.ok) {
            cargarCotizaciones();
        } else {
            alert('Error al cambiar estado');
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

window.onclick = function(e) {
    const modal = document.getElementById('modal');
    if (e.target === modal) modal.style.display = 'none';
};

cargarCotizaciones();
