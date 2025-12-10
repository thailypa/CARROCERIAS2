async function cargarCostos() {
    try {
        const res = await fetch('/api/costo/');
        if (!res.ok) throw new Error('Error cargando costos');
        
        const costos = await res.json();
        const tbody = document.getElementById('tabla');
        tbody.innerHTML = '';
        
        costos.forEach(c => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${c.concepto}</td>
                <td>${c.categoria}</td>
                <td>S/ ${c.monto.toFixed(2)}</td>
                <td>${c.fecha || 'N/A'}</td>
                <td>${c.descripcion || ''}</td>
                <td><button class="btn btn-sm btn-danger" onclick="eliminarCosto(${c.id})">🗑️</button></td>
            `;
            tbody.appendChild(row);
        });
    } catch (error) {
        console.error('Error:', error);
    }
}

function abrirFormulario() {
    document.getElementById('forma')?.reset();
    document.getElementById('modal').style.display = 'block';
}

function cerrarFormulario() {
    document.getElementById('modal').style.display = 'none';
}

document.getElementById('forma')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const concepto = document.getElementById('concepto').value;
    const categoria = document.getElementById('categoria').value;
    const monto = parseFloat(document.getElementById('monto').value);
    const fecha = document.getElementById('fecha').value;
    const descripcion = document.getElementById('descripcion').value;
    
    if (!concepto || !categoria || !monto) {
        alert('Completa todos los campos');
        return;
    }
    
    try {
        const res = await fetch('/api/costo/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                concepto,
                categoria,
                monto,
                fecha,
                descripcion
            })
        });
        
        if (res.ok) {
            alert('Costo registrado');
            cerrarFormulario();
            cargarCostos();
        } else {
            const error = await res.json();
            alert('Error: ' + (error.detail || 'Desconocido'));
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
});

async function eliminarCosto(id) {
    if (!confirm('¿Eliminar?')) return;
    
    try {
        const res = await fetch(`/api/costo/${id}`, { method: 'DELETE' });
        if (res.ok) {
            cargarCostos();
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// Cerrar modal al hacer clic fuera
window.onclick = function(e) {
    const modal = document.getElementById('modal');
    if (e.target === modal) modal.style.display = 'none';
};

cargarCostos();
