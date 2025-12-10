async function cargarCostos() {
    try {
        const res = await fetch('/api/costos/');
        if (res.ok) {
            const datos = await res.json();
            const tbody = document.getElementById('tabla');
            tbody.innerHTML = '';

            datos.forEach(c => {
                const row = document.createElement('tr');
                const concepto = c.concepto || c.descripcion || 'N/A';
                const monto = formatearDinero(c.monto || c.costo_total || 0);
                const fecha = formatearFecha(c.fecha || c.fecha_creacion || c.fecha_adquisicion);
                
                row.innerHTML = `
                    <td>${concepto}</td>
                    <td>${c.categoria || 'N/A'}</td>
                    <td>${monto}</td>
                    <td>${fecha}</td>
                    <td>${c.descripcion || ''}</td>
                    <td class="table-actions">
                        <button class="btn btn-sm btn-danger" onclick="eliminarCosto(${c.id})">🗑️</button>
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

    const monto = document.getElementById('monto').value;
    
    if (!monto || parseFloat(monto) <= 0) {
        alert('Monto debe ser mayor a 0');
        return;
    }

    const datos = {
        concepto: document.getElementById('concepto').value || 'Sin concepto',
        categoria: document.getElementById('categoria').value || 'Otros',
        monto: parseFloat(monto),
        fecha: document.getElementById('fecha').value,
        descripcion: document.getElementById('descripcion').value || ''
    };
    
    console.log('ENVIANDO:', JSON.stringify(datos));

    try {
        const res = await fetch('/api/costos/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });

        const respText = await res.text();
        console.log('Status:', res.status, 'Response:', respText);

        if (res.ok) {
            mostrarAlerta('Costo registrado', 'success');
            document.getElementById('forma').reset();
            cerrarModal('modal');
            cargarCostos();
        } else {
            try {
                const errorData = JSON.parse(respText);
                mostrarAlerta('Error: ' + (errorData.detail || respText), 'danger');
            } catch {
                mostrarAlerta('Error: ' + respText, 'danger');
            }
        }
    } catch (error) {
        console.error('Error:', error);
        mostrarAlerta('Error: ' + error.message, 'danger');
    }
});

async function eliminarCosto(id) {
    if (!confirm('¿Eliminar?')) return;
    try {
        const res = await fetch(`/api/costos/${id}`, { method: 'DELETE' });
        if (res.ok) {
            mostrarAlerta('Eliminado', 'success');
            cargarCostos();
        }
    } catch (error) {
        mostrarAlerta('Error: ' + error.message, 'danger');
    }
}

cargarCostos();
